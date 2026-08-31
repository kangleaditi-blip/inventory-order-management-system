package com.inventory.management.controller;

import com.inventory.management.dto.PurchaseOrderDto;
import com.inventory.management.dto.PurchaseOrderRequest;
import com.inventory.management.service.PurchaseOrderService;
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
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
@Tag(name = "Purchase Orders", description = "Endpoints for purchase order processing")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @GetMapping
    @Operation(summary = "Get all purchase orders (ADMIN and STAFF)")
    public ResponseEntity<List<PurchaseOrderDto>> getAllPurchaseOrders() {
        return ResponseEntity.ok(purchaseOrderService.getAllPurchaseOrders());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get purchase order by ID (ADMIN and STAFF)")
    public ResponseEntity<PurchaseOrderDto> getPurchaseOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrderById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new purchase order (ADMIN only)")
    public ResponseEntity<PurchaseOrderDto> createPurchaseOrder(@Valid @RequestBody PurchaseOrderRequest request, Authentication authentication) {
        String userEmail = authentication != null ? authentication.getName() : "System";
        PurchaseOrderDto created = purchaseOrderService.createPurchaseOrder(request, userEmail);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/receive")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Mark a purchase order as RECEIVED and increase product stock (ADMIN only)")
    public ResponseEntity<PurchaseOrderDto> receivePurchaseOrder(@PathVariable Long id) {
        PurchaseOrderDto updated = purchaseOrderService.receivePurchaseOrder(id);
        return ResponseEntity.ok(updated);
    }
}
