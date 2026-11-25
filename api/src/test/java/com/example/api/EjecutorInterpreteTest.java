package com.example.api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.util.unit.DataSize;

/** Pruebas de integración: cada caso lanza una JVM real con el intérprete original. */
@Timeout(60)
class EjecutorInterpreteTest {

    private static InterpreteProperties limites(Duration tiempoLimite, int maxLineasSalida) {
        return new InterpreteProperties(tiempoLimite, DataSize.ofKilobytes(100), maxLineasSalida, 100_000, "128m");
    }

    private final EjecutorInterprete ejecutor = new EjecutorInterprete(limites(Duration.ofSeconds(10), 1000));

    @Test
    void ejecutaUnProgramaValidoConElInterpreteOriginal() {
        String codigo = """
                haus #Prueba# &
                  wert pegel a = 10 + 5 * 2;
                  melden a;
                  melden #Hola Welt#;
                &
                """;

        ResultadoEjecucion resultado = ejecutor.ejecutar(codigo);

        assertTrue(resultado.exito());
        assertNull(resultado.error());
        assertEquals(List.of("Programa Junior: #Prueba#", "Notificación: 20.0", "Notificación: Hola Welt"),
                resultado.salida());
    }

    @Test
    void ejecutaElProgramaDeMuestraOriginalTestJr() throws IOException {
        String codigo = Files.readString(Path.of("../interprete/src/test/resources/test.jr"));

        ResultadoEjecucion resultado = ejecutor.ejecutar(codigo);

        assertTrue(resultado.exito(), () -> String.valueOf(resultado.error()));
        assertEquals(List.of(
                "Programa Junior: #Casa Junior#",
                "Notificación: Temperatura actual 22.0 grados",
                "Notificación: 22.0",
                "Notificación: true",
                "Notificación: 08:30",
                "Notificación: La hora está dentro del horario permitido",
                "Notificación: Se detectó movimiento",
                "Notificación: El termostato reporta temperatura alta"), resultado.salida());
    }

    @Test
    void errorSemanticoConservaLaSalidaPreviaYReportaLaPosicion() {
        String codigo = """
                haus #Prueba# &
                  melden #antes#;
                  wert pegel a = #texto#;
                  melden #despues#;
                &
                """;

        ResultadoEjecucion resultado = ejecutor.ejecutar(codigo);

        assertFalse(resultado.exito());
        assertEquals(List.of("Programa Junior: #Prueba#", "Notificación: antes"), resultado.salida());
        assertEquals(new ErrorJunior(TipoError.SEMANTICO, 3, 3,
                        "Error semántico (línea 3, columna 3): no se puede inicializar PEGEL con MELDUNG"),
                resultado.error());
    }

    @Test
    void detieneUnProgramaQueSuperaElTiempoLimite() {
        EjecutorInterprete conLimiteCorto = new EjecutorInterprete(limites(Duration.ofSeconds(2), 1000));
        // Dos regelkreis anidados de 99 999 vueltas: ~10^10 iteraciones.
        String codigo = """
                haus #Lento# &
                  wert pegel i = 0;
                  wert pegel j = 0;
                  regelkreis ~i < 99999~ &
                    setzen i = i + 1;
                    setzen j = 0;
                    regelkreis ~j < 99999~ &
                      setzen j = j + 1;
                    &
                  &
                &
                """;

        long inicio = System.nanoTime();
        ResultadoEjecucion resultado = conLimiteCorto.ejecutar(codigo);
        long milisegundos = (System.nanoTime() - inicio) / 1_000_000;

        assertFalse(resultado.exito());
        assertEquals(TipoError.TIEMPO_AGOTADO, resultado.error().tipo());
        assertTrue(milisegundos < 8_000, "la ejecución tardó " + milisegundos + " ms");
    }

    @Test
    void recortaLaSalidaQueExcedeElMaximoDeLineas() {
        EjecutorInterprete conPocasLineas = new EjecutorInterprete(limites(Duration.ofSeconds(10), 5));
        String codigo = """
                haus #Ruidoso# &
                  wert pegel i = 0;
                  regelkreis ~i < 50~ &
                    setzen i = i + 1;
                    melden i;
                  &
                &
                """;

        ResultadoEjecucion resultado = conPocasLineas.ejecutar(codigo);

        assertTrue(resultado.exito());
        assertTrue(resultado.salidaTruncada());
        assertEquals(List.of(
                "Programa Junior: #Ruidoso#",
                "Notificación: 1.0",
                "Notificación: 2.0",
                "Notificación: 3.0",
                "Notificación: 4.0"), resultado.salida());
    }

    @Test
    void noMarcaComoTruncadaUnaSalidaQueLlenaExactamenteElMaximo() {
        EjecutorInterprete conTresLineas = new EjecutorInterprete(limites(Duration.ofSeconds(10), 3));
        String codigo = """
                haus #Justo# &
                  melden 1;
                  melden 2;
                &
                """;

        ResultadoEjecucion resultado = conTresLineas.ejecutar(codigo);

        assertFalse(resultado.salidaTruncada());
        assertEquals(List.of("Programa Junior: #Justo#", "Notificación: 1.0", "Notificación: 2.0"),
                resultado.salida());
    }
}
