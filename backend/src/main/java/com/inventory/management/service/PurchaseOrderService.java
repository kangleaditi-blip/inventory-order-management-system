package com.inventory.management.service;

import com.inventory.management.dto.PurchaseOrderDto;
import com.inventory.management.dto.PurchaseOrderItemDto;
import com.inventory.management.dto.PurchaseOrderItemRequest;
import com.inventory.management.dto.PurchaseOrderRequest;
import com.inventory.management.entity.*;
import com.inventory.management.exception.ResourceNotFoundException;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.PurchaseOrderRepository;
import com.inventory.management.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<PurchaseOrderDto> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAllWithDetails().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PurchaseOrderDto getPurchaseOrderById(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order not found with id: " + id));
        return mapToDto(po);
    }

    @Transactional
    public PurchaseOrderDto createPurchaseOrder(PurchaseOrderRequest request, String userEmail) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + request.getSupplierId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Purchase order must contain at least one item");
        }

        PurchaseOrder purchaseOrder = PurchaseOrder.builder()
                .supplier(supplier)
                .status(PurchaseOrderStatus.PENDING)
                .createdBy(userEmail)
                .totalAmount(BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();

        BigDecimal runningTotal = BigDecimal.ZERO;

        for (PurchaseOrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            BigDecimal itemTotal = itemReq.getCostPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            runningTotal = runningTotal.add(itemTotal);

            PurchaseOrderItem orderItem = PurchaseOrderItem.builder()
                    .purchaseOrder(purchaseOrder)
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .costPrice(itemReq.getCostPrice())
                    .build();

            purchaseOrder.getItems().add(orderItem);
        }

        purchaseOrder.setTotalAmount(runningTotal);
        PurchaseOrder saved = purchaseOrderRepository.save(purchaseOrder);
        auditLogService.logAction("CREATE_PURCHASE_ORDER", "PurchaseOrder", saved.getId(), "Created PO-#" + saved.getId() + " for supplier: " + supplier.getName() + " ($" + runningTotal + ")");
        return mapToDto(saved);
    }

    @Transactional
    public PurchaseOrderDto receivePurchaseOrder(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order not found with id: " + id));

        if (po.getStatus() != PurchaseOrderStatus.PENDING) {
            throw new IllegalArgumentException("Only PENDING purchase orders can be marked as RECEIVED. Current status: " + po.getStatus());
        }

        po.setStatus(PurchaseOrderStatus.RECEIVED);
        po.setReceivedAt(LocalDateTime.now());

        // Update product stock quantities
        for (PurchaseOrderItem item : po.getItems()) {
            Product product = item.getProduct();
            int updatedStock = (product.getStockQuantity() != null ? product.getStockQuantity() : 0) + item.getQuantity();
            product.setStockQuantity(updatedStock);
            productRepository.save(product);
        }

        PurchaseOrder updated = purchaseOrderRepository.save(po);
        auditLogService.logAction("RECEIVE_PURCHASE_ORDER", "PurchaseOrder", updated.getId(), "Marked PO-#" + updated.getId() + " as RECEIVED and updated product stock");
        return mapToDto(updated);
    }

    public PurchaseOrderDto mapToDto(PurchaseOrder po) {
        List<PurchaseOrderItemDto> itemDtos = po.getItems().stream().map(item -> {
            BigDecimal subtotal = item.getCostPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            return PurchaseOrderItemDto.builder()
                    .id(item.getId())
                    .productId(item.getProduct().getId())
                    .productName(item.getProduct().getName())
                    .productSku(item.getProduct().getSku())
                    .quantity(item.getQuantity())
                    .costPrice(item.getCostPrice())
                    .subtotal(subtotal)
                    .build();
        }).collect(Collectors.toList());

        return PurchaseOrderDto.builder()
                .id(po.getId())
                .supplierId(po.getSupplier().getId())
                .supplierName(po.getSupplier().getName())
                .status(po.getStatus())
                .totalAmount(po.getTotalAmount())
                .createdBy(po.getCreatedBy())
                .createdAt(po.getCreatedAt())
                .receivedAt(po.getReceivedAt())
                .items(itemDtos)
                .build();
    }
}
