# API de Junior para el despliegue en línea (Render).
# Compila el intérprete original y la API, y los ejecuta con Java 21.

# --- Etapa 1: compilación ---
FROM maven:3.9-eclipse-temurin-21 AS compilacion
WORKDIR /fuente
COPY pom.xml ./
COPY interprete ./interprete
COPY api ./api
RUN mvn -B -q -DskipTests install \
 && mvn -B -q -f api/pom.xml dependency:copy-dependencies -DincludeScope=runtime -DoutputDirectory=/salida/lib \
 && cp -r api/target/classes /salida/classes

# --- Etapa 2: ejecución ---
FROM eclipse-temurin:21-jre
RUN useradd --system --create-home junior
WORKDIR /app
COPY --from=compilacion /salida ./
USER junior
EXPOSE 8080

# Cada programa Junior corre en una JVM hija (ver EjecutorInterprete), que necesita el intérprete
# como archivos sueltos en el classpath; por eso no se usa un jar ejecutable de Spring Boot.
# La memoria está pensada para el plan gratuito de Render (512 MB): API + una ejecución a la vez.
CMD ["java", "-Xmx192m", "-Xss512k", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", \
     "-cp", "/app/classes:/app/lib/*", "com.example.api.JuniorApiApplication"]
