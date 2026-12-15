# Stage 1: Build Spring Boot JAR
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests package

# Stage 2: Minimal Runtime Image
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN apk add --no-cache curl \
    && addgroup -S sfit \
    && adduser -S sfit -G sfit \
    && mkdir -p /app/uploads \
    && chown -R sfit:sfit /app

COPY --from=build /app/target/*.jar /app/app.jar

USER sfit
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD curl -fsS http://localhost:5000/api/health || exit 1

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
