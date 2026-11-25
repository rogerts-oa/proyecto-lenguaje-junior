package com.example.api;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Devuelve las peticiones mal formadas con el mismo formato JSON que una ejecución. */
@RestControllerAdvice
public class ManejadorErrores {

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ResultadoEjecucion> cuerpoIlegible(HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest().body(ResultadoEjecucion.solicitudInvalida(
                "El cuerpo de la petición debe ser un JSON con el campo 'codigo'."));
    }
}
