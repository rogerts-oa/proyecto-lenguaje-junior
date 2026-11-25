package com.example.api;

/**
 * Error de una ejecución. {@code mensaje} conserva el texto exacto del intérprete;
 * {@code linea} y {@code columna} son nulos cuando el error no apunta al código.
 */
public record ErrorJunior(TipoError tipo, Integer linea, Integer columna, String mensaje) {
}
