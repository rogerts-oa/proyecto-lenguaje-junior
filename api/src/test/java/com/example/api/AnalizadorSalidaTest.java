package com.example.api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * Las entradas son copias literales de lo que imprime el Main original
 * (stdout) y la JVM al terminar con una excepción no capturada (stderr).
 */
class AnalizadorSalidaTest {

    private static final String RUTA = "/tmp/junior-123/programa.jr";

    @Test
    void quitaLasLineasDeControlStartYFinishDelMain() {
        List<String> stdout = List.of(
                "START: " + RUTA,
                "Programa Junior: #Prueba#",
                "Notificación: 20.0",
                "FINISH: " + RUTA);

        assertEquals(List.of("Programa Junior: #Prueba#", "Notificación: 20.0"),
                AnalizadorSalida.salidaDelPrograma(stdout, RUTA));
    }

    @Test
    void conservaLaSalidaParcialCuandoElProgramaFallaAntesDeFinish() {
        List<String> stdout = List.of(
                "START: " + RUTA,
                "Programa Junior: #Prueba#",
                "Notificación: antes");

        assertEquals(List.of("Programa Junior: #Prueba#", "Notificación: antes"),
                AnalizadorSalida.salidaDelPrograma(stdout, RUTA));
    }

    @Test
    void clasificaErrorLexicoConLineaYColumna() {
        List<String> stderr = List.of(
                "Exception in thread \"main\" java.lang.IllegalArgumentException: Error léxico (línea 2, columna 20): token recognition error at: '@'",
                "\tat com.example.Main$1.syntaxError(Main.java:55)");

        assertEquals(new ErrorJunior(TipoError.LEXICO, 2, 20,
                        "Error léxico (línea 2, columna 20): token recognition error at: '@'"),
                AnalizadorSalida.errorDesde(stderr));
    }

    @Test
    void clasificaErrorSintacticoConLineaYColumna() {
        List<String> stderr = List.of(
                "Exception in thread \"main\" java.lang.IllegalArgumentException: Error sintáctico (línea 2, columna 18): mismatched input ';' expecting {AN, AUS, UHR, '!', '+', '-', '~', UHRZEITWERT, ZAHL, TEXTWERT, KENNUNG}",
                "\tat com.example.Main$2.syntaxError(Main.java:66)");

        assertEquals(new ErrorJunior(TipoError.SINTACTICO, 2, 18,
                        "Error sintáctico (línea 2, columna 18): mismatched input ';' expecting {AN, AUS, UHR, '!', '+', '-', '~', UHRZEITWERT, ZAHL, TEXTWERT, KENNUNG}"),
                AnalizadorSalida.errorDesde(stderr));
    }

    @Test
    void clasificaErrorSemanticoConLineaYColumna() {
        List<String> stderr = List.of(
                "Exception in thread \"main\" java.lang.RuntimeException: Error semántico (línea 3, columna 3): no se puede inicializar PEGEL con MELDUNG",
                "\tat com.example.JuniorCustomVisitor.error(JuniorCustomVisitor.java:25)");

        assertEquals(new ErrorJunior(TipoError.SEMANTICO, 3, 3,
                        "Error semántico (línea 3, columna 3): no se puede inicializar PEGEL con MELDUNG"),
                AnalizadorSalida.errorDesde(stderr));
    }

    @Test
    void excepcionInesperadaDelInterpreteEsErrorDeEjecucion() {
        List<String> stderr = List.of(
                "Exception in thread \"main\" java.lang.StackOverflowError",
                "\tat com.example.JuniorCustomVisitor.visitPrimary(JuniorCustomVisitor.java:290)");

        ErrorJunior error = AnalizadorSalida.errorDesde(stderr);

        assertEquals(TipoError.EJECUCION, error.tipo());
        assertNull(error.linea());
        assertNull(error.columna());
        assertTrue(error.mensaje().contains("StackOverflowError"), error.mensaje());
    }

    @Test
    void falloDeLaJvmSinExcepcionTambienEsErrorDeEjecucion() {
        List<String> stderr = List.of(
                "Error: Could not find or load main class com.example.Main",
                "Caused by: java.lang.ClassNotFoundException: com.example.Main");

        ErrorJunior error = AnalizadorSalida.errorDesde(stderr);

        assertEquals(TipoError.EJECUCION, error.tipo());
        assertTrue(error.mensaje().contains("Could not find or load main class com.example.Main"), error.mensaje());
    }
}
