package com.example.api;

/** Cuerpo JSON de {@code POST /api/ejecutar}: {@code {"codigo": "haus #...# & ... &"}}. */
public record SolicitudEjecucion(String codigo) {
}
