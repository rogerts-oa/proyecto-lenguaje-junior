package com.example.api;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Permite que el frontend local (otro puerto) llame a la API desde el navegador. */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final List<String> origenesPermitidos;

    public CorsConfig(@Value("${junior.cors.origenes-permitidos}") List<String> origenesPermitidos) {
        this.origenesPermitidos = origenesPermitidos;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOriginPatterns(origenesPermitidos.toArray(String[]::new))
                .allowedMethods("GET", "POST");
    }
}
