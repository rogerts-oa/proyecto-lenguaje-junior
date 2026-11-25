package com.example.api;

import java.util.List;

/**
 * Respuesta JSON de {@code POST /api/ejecutar}.
 *
 * @param exito          el programa terminó sin errores
 * @param salida         líneas impresas por el intérprete, incluso si después falló
 * @param error          detalle del error, o {@code null} si no hubo
 * @param salidaTruncada la salida superó los límites y se recortó
 * @param duracionMs     tiempo total de la ejecución en milisegundos
 */
public record ResultadoEjecucion(boolean exito, List<String> salida, ErrorJunior error,
                                 boolean salidaTruncada, long duracionMs) {

    /** Respuesta para una petición que no llegó a ejecutarse. */
    static ResultadoEjecucion solicitudInvalida(String mensaje) {
        return new ResultadoEjecucion(false, List.of(),
                new ErrorJunior(TipoError.SOLICITUD_INVALIDA, null, null, mensaje), false, 0);
    }
}
