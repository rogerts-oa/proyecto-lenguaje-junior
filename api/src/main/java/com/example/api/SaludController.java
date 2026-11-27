package com.example.api;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Indica que la API está activa (lo usa el servicio de hospedaje para revisarla). */
@RestController
@RequestMapping("/api")
public class SaludController {

    @GetMapping("/salud")
    public Map<String, String> salud() {
        return Map.of("estado", "activa");
    }
}
