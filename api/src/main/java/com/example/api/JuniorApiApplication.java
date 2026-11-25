package com.example.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/** Punto de entrada de la API REST que expone el intérprete Junior por HTTP. */
@SpringBootApplication
@ConfigurationPropertiesScan
public class JuniorApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(JuniorApiApplication.class, args);
    }
}
