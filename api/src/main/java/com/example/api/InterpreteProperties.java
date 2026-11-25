package com.example.api;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.util.unit.DataSize;

/**
 * Límites de seguridad para cada ejecución del intérprete
 * (propiedades {@code junior.interprete.*} en application.properties).
 *
 * @param tiempoLimite        tiempo máximo antes de terminar el proceso del intérprete
 * @param tamanoMaximoCodigo  tamaño máximo del código fuente recibido
 * @param maxLineasSalida     líneas de salida del programa que se devuelven como máximo
 * @param maxCaracteresSalida caracteres de salida que se devuelven como máximo
 * @param memoriaMaxima       valor de -Xmx para la JVM del intérprete
 */
@ConfigurationProperties("junior.interprete")
public record InterpreteProperties(
        @DefaultValue("5s") Duration tiempoLimite,
        @DefaultValue("100KB") DataSize tamanoMaximoCodigo,
        @DefaultValue("1000") int maxLineasSalida,
        @DefaultValue("100000") int maxCaracteresSalida,
        @DefaultValue("128m") String memoriaMaxima) {
}
