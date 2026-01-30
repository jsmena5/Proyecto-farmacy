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

COPY --from=build /app/target/customer-service-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8093
ENTRYPOINT ["java","-jar","/app/app.jar"]