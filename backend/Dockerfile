# Build stage
FROM gradle:8.5-jdk17 AS build
COPY --chown=gradle:gradle . /home/gradle/src
WORKDIR /home/gradle/src
RUN ./gradlew bootJar --no-daemon

# Run stage
FROM eclipse-temurin:17-jre-alpine
EXPOSE 8081
RUN mkdir /app
COPY --from=build /home/gradle/src/build/libs/*.jar /app/v-office-backend.jar
# Tạo thư mục lưu tệp đính kèm uploads
RUN mkdir -p /app/uploads
WORKDIR /app
ENTRYPOINT ["java", "-jar", "/app/v-office-backend.jar"]
