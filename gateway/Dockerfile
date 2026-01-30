# Imagen base con Java 21 (compatible con Spring Boot 3)
FROM openjdk:17.0.2

# Directorio de trabajo
WORKDIR /app

# Copia del JAR generado por Maven dentro de la imagen
COPY target/*-SNAPSHOT.jar /app/app.jar

# Puerto que expone la API
EXPOSE 8080

# Comando de arranque
ENTRYPOINT ["java","-jar","/app/app.jar"]