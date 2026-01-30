# ============================
# Build stage
# ============================
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn -q -DskipTests clean package

# ============================
# Runtime stage
# ============================
FROM openjdk:17.0.2
WORKDIR /app

COPY --from=build /app/target/sucursales-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8092
ENTRYPOINT ["java","-jar","/app/app.jar"]