package com.example.api;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayInputStream;
import java.util.List;
import org.junit.jupiter.api.Test;

class LectorAcotadoTest {

    private static ByteArrayInputStream flujo(String texto) {
        return new ByteArrayInputStream(texto.getBytes(UTF_8));
    }

    @Test
    void separaLineasConSaltosUnixYWindowsSinLineaVaciaAlFinal() {
        LectorAcotado lector = new LectorAcotado(flujo("uno\r\ndos\ntres\n"), 100, 1000);

        lector.run();

        assertEquals(List.of("uno", "dos", "tres"), lector.lineas());
        assertFalse(lector.truncado());
    }

    @Test
    void decodificaLaSalidaComoUtf8() {
        LectorAcotado lector = new LectorAcotado(flujo("Notificación: Größe ñ\n"), 100, 1000);

        lector.run();

        assertEquals(List.of("Notificación: Größe ñ"), lector.lineas());
    }

    @Test
    void conservaSoloElMaximoDeLineas() {
        LectorAcotado lector = new LectorAcotado(flujo("l1\nl2\nl3\nl4\nl5\n"), 3, 1000);

        lector.run();

        assertEquals(List.of("l1", "l2", "l3"), lector.lineas());
        assertTrue(lector.truncado());
    }

    @Test
    void recortaCuandoSeSuperaElMaximoDeCaracteres() {
        LectorAcotado lector = new LectorAcotado(flujo("abcdefghij\nxyz"), 100, 4);

        lector.run();

        assertEquals(List.of("abcd"), lector.lineas());
        assertTrue(lector.truncado());
    }

    @Test
    void consumeTodoElFlujoAunqueYaEsteTruncado() {
        // Si dejara de leer, el proceso hijo se bloquearía al llenar la tubería.
        ByteArrayInputStream entrada = flujo("a\nb\nc\nd\ne\n");

        new LectorAcotado(entrada, 1, 1000).run();

        assertEquals(0, entrada.available());
    }
}
