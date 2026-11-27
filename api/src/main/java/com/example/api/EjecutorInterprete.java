package com.example.api;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.io.File;
import java.io.IOException;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;

/**
 * Ejecuta programas Junior con el intérprete ORIGINAL ({@code com.example.Main},
 * sin modificaciones) en un proceso Java independiente por cada ejecución.
 *
 * <p>Se usa un proceso aparte porque el intérprete escribe directamente en
 * {@code System.out} (global a la JVM: dos ejecuciones simultáneas mezclarían su
 * salida) y porque un proceso sí puede terminarse a la fuerza si el programa no
 * acaba, cosa que Java no permite hacer con un hilo.
 */
@Service
public class EjecutorInterprete {

    private static final String CLASE_PRINCIPAL = "com.example.Main";
    private static final String NOMBRE_PROGRAMA = "programa.jr";
    private static final int MAX_LINEAS_STDERR = 200;
    private static final int MAX_CARACTERES_STDERR = 20_000;
    /** El Main original imprime "START: ..." y "FINISH: ..." además de la salida del programa. */
    private static final int LINEAS_DE_CONTROL = 2;

    private final InterpreteProperties limites;
    private final String java;
    private final String classpath;

    public EjecutorInterprete(InterpreteProperties limites) {
        this.limites = limites;
        this.java = Path.of(System.getProperty("java.home"), "bin", "java").toString();
        this.classpath = classpathDelInterprete();
    }

    public ResultadoEjecucion ejecutar(String codigo) {
        long inicio = System.nanoTime();
        Path directorio = null;
        try {
            directorio = Files.createTempDirectory("junior-");
            Path programa = directorio.resolve(NOMBRE_PROGRAMA);
            Files.writeString(programa, codigo, UTF_8);
            return ejecutarProceso(programa, inicio);
        } catch (IOException e) {
            return fallo(new ErrorJunior(TipoError.EJECUCION, null, null,
                    "No se pudo iniciar el intérprete: " + e.getMessage()), inicio);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return fallo(new ErrorJunior(TipoError.EJECUCION, null, null,
                    "La ejecución fue interrumpida."), inicio);
        } finally {
            borrar(directorio);
        }
    }

    private ResultadoEjecucion ejecutarProceso(Path programa, long inicio)
            throws IOException, InterruptedException {
        Process proceso = new ProcessBuilder(comando(programa))
                .directory(programa.getParent().toFile())
                .start();
        proceso.getOutputStream().close(); // Junior no lee de la entrada estándar.

        LectorAcotado stdout = new LectorAcotado(proceso.getInputStream(),
                limites.maxLineasSalida() + LINEAS_DE_CONTROL, limites.maxCaracteresSalida());
        LectorAcotado stderr = new LectorAcotado(proceso.getErrorStream(),
                MAX_LINEAS_STDERR, MAX_CARACTERES_STDERR);
        Thread hiloSalida = iniciar(stdout, "junior-stdout");
        Thread hiloError = iniciar(stderr, "junior-stderr");

        boolean termino = proceso.waitFor(limites.tiempoLimite().toMillis(), TimeUnit.MILLISECONDS);
        if (!termino) {
            proceso.destroyForcibly().waitFor();
        }
        hiloSalida.join();
        hiloError.join();

        List<String> salida = AnalizadorSalida.salidaDelPrograma(stdout.lineas(), programa.toString());
        boolean truncada = stdout.truncado();
        if (salida.size() > limites.maxLineasSalida()) {
            salida = salida.subList(0, limites.maxLineasSalida());
            truncada = true;
        }

        ErrorJunior error = null;
        if (!termino) {
            error = new ErrorJunior(TipoError.TIEMPO_AGOTADO, null, null, String.format(Locale.ROOT,
                    "El programa superó el tiempo límite de %.1f s y fue detenido. "
                            + "Revisa que los ciclos regelkreis terminen.",
                    limites.tiempoLimite().toMillis() / 1000.0));
        } else if (proceso.exitValue() != 0) {
            error = AnalizadorSalida.errorDesde(stderr.lineas());
        }
        return new ResultadoEjecucion(error == null, List.copyOf(salida), error, truncada, milisegundosDesde(inicio));
    }

    private List<String> comando(Path programa) {
        List<String> comando = new ArrayList<>();
        comando.add(java);
        comando.add("-Xmx" + limites.memoriaMaxima());
        // Arranque rápido para procesos de vida corta.
        comando.add("-XX:+UseSerialGC");
        comando.add("-XX:TieredStopAtLevel=1");
        // Salida en UTF-8 sin importar la configuración regional del sistema.
        comando.add("-Dfile.encoding=UTF-8");
        comando.add("-Dstdout.encoding=UTF-8");
        comando.add("-Dstderr.encoding=UTF-8");
        comando.add("-Dsun.stdout.encoding=UTF-8");
        comando.add("-Dsun.stderr.encoding=UTF-8");
        comando.add("-cp");
        comando.add(classpath);
        comando.add(CLASE_PRINCIPAL);
        comando.add(programa.toString());
        return comando;
    }

    private static Thread iniciar(Runnable tarea, String nombre) {
        Thread hilo = new Thread(tarea, nombre);
        hilo.setDaemon(true);
        hilo.start();
        return hilo;
    }

    private static ResultadoEjecucion fallo(ErrorJunior error, long inicio) {
        return new ResultadoEjecucion(false, List.of(), error, false, milisegundosDesde(inicio));
    }

    private static long milisegundosDesde(long inicio) {
        return (System.nanoTime() - inicio) / 1_000_000;
    }

    /** Classpath mínimo del proceso hijo: el intérprete original y el runtime de ANTLR. */
    private static String classpathDelInterprete() {
        return Stream.of(com.example.Main.class, org.antlr.v4.runtime.CharStream.class)
                .map(EjecutorInterprete::ubicacion)
                .distinct()
                .collect(Collectors.joining(File.pathSeparator));
    }

    private static String ubicacion(Class<?> clase) {
        try {
            URL url = clase.getProtectionDomain().getCodeSource().getLocation();
            return Path.of(url.toURI()).toString();
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo ubicar " + clase.getName()
                    + " en el sistema de archivos. Inicia la API con 'mvn spring-boot:run'.", e);
        }
    }

    private static void borrar(Path directorio) {
        if (directorio == null) {
            return;
        }
        try (Stream<Path> rutas = Files.walk(directorio)) {
            rutas.sorted(Comparator.reverseOrder()).forEach(ruta -> ruta.toFile().delete());
        } catch (IOException e) {
            // Archivo temporal: si no se puede borrar, el sistema lo limpiará después.
        }
    }
}
