package com.example.api;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.util.ArrayList;
import java.util.List;

/**
 * Lee la salida de un proceso línea por línea guardando como máximo
 * {@code maxLineas} líneas y {@code maxCaracteres} caracteres. Lo que excede
 * se descarta, pero el flujo se sigue leyendo hasta el final para que el
 * proceso nunca se bloquee por tener la tubería llena.
 */
final class LectorAcotado implements Runnable {

    private final InputStream flujo;
    private final int maxLineas;
    private final int maxCaracteres;

    private final List<String> lineas = new ArrayList<>();
    private final StringBuilder actual = new StringBuilder();
    private boolean hayLineaPendiente;
    private int caracteres;
    private boolean truncado;

    LectorAcotado(InputStream flujo, int maxLineas, int maxCaracteres) {
        this.flujo = flujo;
        this.maxLineas = maxLineas;
        this.maxCaracteres = maxCaracteres;
    }

    @Override
    public void run() {
        try (Reader lector = new InputStreamReader(flujo, UTF_8)) {
            char[] bufer = new char[8192];
            int leidos;
            while ((leidos = lector.read(bufer)) != -1) {
                for (int i = 0; i < leidos; i++) {
                    procesar(bufer[i]);
                }
            }
        } catch (IOException e) {
            // El proceso cerró su salida de forma abrupta; se conserva lo leído.
        }
        if (hayLineaPendiente) {
            terminarLinea();
        }
    }

    private void procesar(char c) {
        if (c == '\n') {
            terminarLinea();
            return;
        }
        hayLineaPendiente = true;
        if (c == '\r') {
            return;
        }
        if (caracteres < maxCaracteres) {
            actual.append(c);
            caracteres++;
        } else {
            truncado = true;
        }
    }

    private void terminarLinea() {
        boolean sinPresupuesto = actual.length() == 0 && caracteres >= maxCaracteres;
        if (sinPresupuesto || lineas.size() >= maxLineas) {
            truncado = true;
        } else {
            lineas.add(actual.toString());
        }
        actual.setLength(0);
        hayLineaPendiente = false;
    }

    List<String> lineas() {
        return List.copyOf(lineas);
    }

    boolean truncado() {
        return truncado;
    }
}
