package com.example.api;

/** Categorías de error que la API reporta al frontend. */
public enum TipoError {
    /** Reportado por el lexer del intérprete original. */
    LEXICO,
    /** Reportado por el parser del intérprete original. */
    SINTACTICO,
    /** Reportado por el JuniorCustomVisitor (tipos, variables, división entre cero...). */
    SEMANTICO,
    /** Excepción no prevista por el intérprete o fallo de la JVM que lo ejecuta. */
    EJECUCION,
    /** El programa superó el tiempo límite y su proceso fue terminado. */
    TIEMPO_AGOTADO,
    /** La petición HTTP no es válida (falta el código, JSON mal formado, tamaño excedido). */
    SOLICITUD_INVALIDA
}
