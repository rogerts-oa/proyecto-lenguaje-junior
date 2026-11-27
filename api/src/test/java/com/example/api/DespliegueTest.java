package com.example.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Configuración para el despliegue en línea: los orígenes CORS se definen con la variable
 * JUNIOR_CORS_ORIGENES (el dominio del frontend en Vercel) y /api/salud responde para que
 * el servicio de hospedaje sepa que la API está viva.
 */
@SpringBootTest(properties = "JUNIOR_CORS_ORIGENES=https://proyecto-lenguaje-junior*.vercel.app")
@AutoConfigureMockMvc
class DespliegueTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void permiteElDominioDelFrontendDefinidoPorVariableDeEntorno() throws Exception {
        mvc.perform(options("/api/ejecutar")
                        .header("Origin", "https://proyecto-lenguaje-junior.vercel.app")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://proyecto-lenguaje-junior.vercel.app"));
    }

    @Test
    void laVariableReemplazaLosOrigenesLocales() throws Exception {
        mvc.perform(options("/api/ejecutar")
                        .header("Origin", "https://otro-sitio.vercel.app")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void saludRespondeQueLaApiEstaActiva() throws Exception {
        mvc.perform(get("/api/salud"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("activa"));
    }
}
