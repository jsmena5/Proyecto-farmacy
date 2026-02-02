# ==========================================
# (1) BUILD STAGE: compila el JAR con Maven
# ==========================================
FROM maven:3.9.8-eclipse-temurin-17 AS build

WORKDIR /app

# Copiamos primero el pom para aprovechar cache de dependencias
COPY pom.xml ./
RUN mvn -q -DskipTests dependency:go-offline

# Copiamos el resto del proyecto (incluye src/main/resources/application.yaml)
COPY . .

# Compilación final (genera el jar en /app/target/)
RUN mvn -q -DskipTests clean package


# ==========================================
# (2) RUNTIME STAGE: corre el JAR ya compilado
# ==========================================
FROM eclipse-temurin:17-jre

WORKDIR /app

# Copiamos el jar compilado desde el build stage
COPY --from=build /app/target/*-SNAPSHOT.jar /app/app.jar

EXPOSE 8080

ENTRYPOINT ["java","-jar","/app/app.jar"]