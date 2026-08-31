package com.inventory.management.controller;

import com.inventory.management.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/hello")
@Tag(name = "Health Check & System Hello", description = "Endpoints for testing server connectivity and health")
public class HelloController {

    @GetMapping
    @Operation(summary = "Hello World Health Endpoint", description = "Returns system operational status and metadata")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHello() {
        Map<String, Object> payload = Map.of(
                "status", "UP",
                "service", "Inventory & Order Management System API",
                "version", "v1.0.0",
                "environment", "Development",
                "framework", "Spring Boot 3.3.2 (Java 21)"
        );

        return ResponseEntity.ok(
                ApiResponse.success("Backend REST API skeleton initialized successfully!", payload)
        );
    }
}
