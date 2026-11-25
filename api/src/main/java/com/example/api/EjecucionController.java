package com.example.api;

import static java.nio.charset.StandardCharsets.UTF_8;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Recibe el código fuente del editor web y devuelve el resultado del intérprete.
 * Los errores del programa (léxicos, sintácticos, semánticos, de ejecución) se
 * responden con 200: la petición se atendió y el error forma parte del resultado.
 */
@RestController
@RequestMapping("/api")
public class EjecucionController {

    private final EjecutorInterprete ejecutor;
    private final InterpreteProperties limites;

    public EjecucionController(EjecutorInterprete ejecutor, InterpreteProperties limites) {
        this.ejecutor = ejecutor;
        this.limites = limites;
    }

    @PostMapping("/ejecutar")
    public ResponseEntity<ResultadoEjecucion> ejecutar(@RequestBody SolicitudEjecucion solicitud) {
        String codigo = solicitud.codigo();
        if (codigo == null) {
            return ResponseEntity.badRequest().body(ResultadoEjecucion.solicitudInvalida(
                    "Falta el campo 'codigo' con el programa Junior."));
        }
        if (codigo.getBytes(UTF_8).length > limites.tamanoMaximoCodigo().toBytes()) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(ResultadoEjecucion.solicitudInvalida(
                    "El código supera el tamaño máximo de " + limites.tamanoMaximoCodigo().toKilobytes() + " KB."));
        }
        return ResponseEntity.ok(ejecutor.ejecutar(codigo));
    }
}
