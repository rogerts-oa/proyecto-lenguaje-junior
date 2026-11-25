package com.example.api;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Contrato HTTP que consumirá el frontend. Usa el intérprete real (sin mocks). */
@SpringBootTest
@AutoConfigureMockMvc
class EjecucionControllerTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void ejecutaElCodigoRecibidoYDevuelveLaSalidaEnJson() throws Exception {
        mvc.perform(post("/api/ejecutar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\": \"haus #Web# & melden 1 + 1; &\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exito").value(true))
                .andExpect(jsonPath("$.salida[0]").value("Programa Junior: #Web#"))
                .andExpect(jsonPath("$.salida[1]").value("Notificación: 2.0"))
                .andExpect(jsonPath("$.error").value(nullValue()));
    }

    @Test
    void unErrorDelProgramaSeDevuelveComoRespuestaExitosaConElDetalle() throws Exception {
        mvc.perform(post("/api/ejecutar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\": \"haus #Web# & melden ; &\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exito").value(false))
                .andExpect(jsonPath("$.error.tipo").value("SINTACTICO"))
                .andExpect(jsonPath("$.error.linea").value(1));
    }

    @Test
    void rechazaUnaPeticionSinCodigo() throws Exception {
        mvc.perform(post("/api/ejecutar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.exito").value(false))
                .andExpect(jsonPath("$.error.tipo").value("SOLICITUD_INVALIDA"));
    }

    @Test
    void rechazaUnJsonMalFormado() throws Exception {
        mvc.perform(post("/api/ejecutar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\": "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.tipo").value("SOLICITUD_INVALIDA"));
    }

    @Test
    void rechazaCodigoQueSuperaElTamanoMaximo() throws Exception {
        String codigoEnorme = "a".repeat(100 * 1024 + 1); // límite por defecto: 100 KB

        mvc.perform(post("/api/ejecutar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\": \"" + codigoEnorme + "\"}"))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.error.tipo").value("SOLICITUD_INVALIDA"));
    }

    @Test
    void permiteLlamadasDesdeElFrontendLocal() throws Exception {
        mvc.perform(options("/api/ejecutar")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    @Test
    void rechazaLlamadasDesdeOtrosOrigenes() throws Exception {
        mvc.perform(options("/api/ejecutar")
                        .header("Origin", "https://sitio-externo.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }
}
