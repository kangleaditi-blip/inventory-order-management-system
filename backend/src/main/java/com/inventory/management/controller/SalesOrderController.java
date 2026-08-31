package com.inventory.management.controller;

import com.inventory.management.dto.SalesOrderDto;
import com.inventory.management.dto.SalesOrderRequest;
import com.inventory.management.service.SalesOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sales-orders")
@RequiredArgsConstructor
@Tag(name = "Sales Orders", description = "Endpoints for sales order processing")
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    @GetMapping
    @Operation(summary = "Get all sales orders (ADMIN and STAFF)")
    public ResponseEntity<List<SalesOrderDto>> getAllSalesOrders() {
        return ResponseEntity.ok(salesOrderService.getAllSalesOrders());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get sales order by ID (ADMIN and STAFF)")
    public ResponseEntity<SalesOrderDto> getSalesOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(salesOrderService.getSalesOrderById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new sales order with stock validation and deduction (ADMIN and STAFF)")
    public ResponseEntity<SalesOrderDto> createSalesOrder(@Valid @RequestBody SalesOrderRequest request, Authentication authentication) {
        String userEmail = authentication != null ? authentication.getName() : "System";
        SalesOrderDto created = salesOrderService.createSalesOrder(request, userEmail);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cancel a sales order (ADMIN only)")
    public ResponseEntity<SalesOrderDto> cancelSalesOrder(@PathVariable Long id) {
        SalesOrderDto updated = salesOrderService.cancelSalesOrder(id);
        return ResponseEntity.ok(updated);
    }
}
