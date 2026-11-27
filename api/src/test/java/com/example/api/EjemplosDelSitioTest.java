package com.example.api;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.util.unit.DataSize;

/**
 * Todo ejemplo publicado en el sitio (web/src/ejemplos/*.jr) debe correr sin
 * errores en el intérprete original: si un ejemplo deja de ser válido, el build falla.
 */
@Timeout(120)
class EjemplosDelSitioTest {

    private static final Path CARPETA_EJEMPLOS = Path.of("../web/src/ejemplos");

    private final EjecutorInterprete ejecutor = new EjecutorInterprete(
            new InterpreteProperties(Duration.ofSeconds(10), DataSize.ofKilobytes(100), 1000, 100_000, "128m"));

    static List<Path> ejemplos() throws IOException {
        if (!Files.isDirectory(CARPETA_EJEMPLOS)) {
            return List.of();
        }
        // Incluye subcarpetas, como los ejemplos de las lecciones del tutorial (ejemplos/lecciones/).
        try (Stream<Path> archivos = Files.walk(CARPETA_EJEMPLOS)) {
            return archivos.filter(archivo -> archivo.toString().endsWith(".jr")).sorted().toList();
        }
    }

    @Test
    void elSitioPublicaAlMenosUnEjemplo() throws IOException {
        assertFalse(ejemplos().isEmpty(), "No hay ejemplos en " + CARPETA_EJEMPLOS.toAbsolutePath());
    }

    @Test
    void incluyeLosEjemplosDeLasLecciones() throws IOException {
        Path ejemploDeLeccion = CARPETA_EJEMPLOS.resolve("lecciones/tipos-de-datos.jr");

        assertTrue(ejemplos().contains(ejemploDeLeccion),
                "Los ejemplos de las lecciones también deben validarse: falta " + ejemploDeLeccion);
    }

    @ParameterizedTest(name = "{0}", allowZeroInvocations = true)
    @MethodSource("ejemplos")
    void cadaEjemploCorreSinErroresEnElInterprete(Path ejemplo) throws IOException {
        ResultadoEjecucion resultado = ejecutor.ejecutar(Files.readString(ejemplo));

        assertTrue(resultado.exito(), () -> ejemplo.getFileName() + " falló: " + resultado.error());
    }
}
