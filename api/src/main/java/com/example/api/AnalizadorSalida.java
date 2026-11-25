package com.example.api;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Interpreta lo que imprime el proceso del intérprete original.
 *
 * <p>El {@code Main} original escribe {@code START: <ruta>} y {@code FINISH: <ruta>}
 * alrededor de la salida del programa, y deja escapar los errores como excepciones
 * no capturadas, que la JVM imprime en stderr como
 * {@code Exception in thread "main" <clase>: <mensaje>}.
 */
final class AnalizadorSalida {

    private static final Pattern EXCEPCION =
            Pattern.compile("^Exception in thread \"main\" ([\\w.$]+)(?:: (.*))?$");
    private static final Pattern ERROR_INTERPRETE =
            Pattern.compile("^Error (léxico|sintáctico|semántico) \\(línea (\\d+), columna (\\d+)\\): .*$");

    private AnalizadorSalida() {
    }

    /** Devuelve solo lo que imprimió el programa Junior, sin las líneas de control del Main. */
    static List<String> salidaDelPrograma(List<String> stdout, String rutaPrograma) {
        List<String> salida = new ArrayList<>(stdout);
        if (!salida.isEmpty() && salida.get(0).equals("START: " + rutaPrograma)) {
            salida.remove(0);
        }
        int ultima = salida.size() - 1;
        if (ultima >= 0 && salida.get(ultima).equals("FINISH: " + rutaPrograma)) {
            salida.remove(ultima);
        }
        return salida;
    }

    /** Clasifica el error que el proceso del intérprete dejó en stderr. */
    static ErrorJunior errorDesde(List<String> stderr) {
        for (String linea : stderr) {
            Matcher excepcion = EXCEPCION.matcher(linea);
            if (excepcion.matches()) {
                return desdeExcepcion(excepcion.group(1), excepcion.group(2));
            }
        }
        String primeraLinea = stderr.stream().filter(l -> !l.isBlank()).findFirst()
                .orElse("el proceso terminó sin mensaje");
        return new ErrorJunior(TipoError.EJECUCION, null, null,
                "Error de ejecución del intérprete: " + primeraLinea);
    }

    private static ErrorJunior desdeExcepcion(String clase, String mensaje) {
        if (mensaje != null) {
            Matcher error = ERROR_INTERPRETE.matcher(mensaje);
            if (error.matches()) {
                return new ErrorJunior(tipoDe(error.group(1)),
                        Integer.valueOf(error.group(2)), Integer.valueOf(error.group(3)), mensaje);
            }
        }
        String detalle = mensaje == null ? clase : clase + ": " + mensaje;
        return new ErrorJunior(TipoError.EJECUCION, null, null, "Error de ejecución: " + detalle);
    }

    private static TipoError tipoDe(String categoria) {
        return switch (categoria) {
            case "léxico" -> TipoError.LEXICO;
            case "sintáctico" -> TipoError.SINTACTICO;
            default -> TipoError.SEMANTICO;
        };
    }
}
