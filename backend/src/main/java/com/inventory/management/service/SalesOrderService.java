package com.inventory.management.service;

import com.inventory.management.dto.SalesOrderDto;
import com.inventory.management.dto.SalesOrderItemDto;
import com.inventory.management.dto.SalesOrderItemRequest;
import com.inventory.management.dto.SalesOrderRequest;
import com.inventory.management.entity.*;
import com.inventory.management.exception.InsufficientStockException;
import com.inventory.management.exception.ResourceNotFoundException;
import com.inventory.management.repository.CustomerRepository;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<SalesOrderDto> getAllSalesOrders() {
        return salesOrderRepository.findAllWithDetails().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SalesOrderDto getSalesOrderById(Long id) {
        SalesOrder so = salesOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales Order not found with id: " + id));
        return mapToDto(so);
    }

    @Transactional
    public SalesOrderDto createSalesOrder(SalesOrderRequest request, String userEmail) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Sales order must contain at least one item");
        }

        // Validate stock availability for ALL products first
        for (SalesOrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            int availableStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
            if (availableStock < itemReq.getQuantity()) {
                throw new InsufficientStockException(String.format(
                        "Insufficient stock for product '%s' (SKU: %s). Requested: %d, Available: %d",
                        product.getName(), product.getSku(), itemReq.getQuantity(), availableStock
                ));
            }
        }

        SalesOrder salesOrder = SalesOrder.builder()
                .customer(customer)
                .status(SalesOrderStatus.COMPLETED)
                .createdBy(userEmail)
                .totalAmount(BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();

        BigDecimal runningTotal = BigDecimal.ZERO;

        for (SalesOrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId()).get();

            // Deduct stock quantity
            int updatedStock = product.getStockQuantity() - itemReq.getQuantity();
            product.setStockQuantity(updatedStock);
            productRepository.save(product);

            BigDecimal itemTotal = itemReq.getSalePrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            runningTotal = runningTotal.add(itemTotal);

            SalesOrderItem orderItem = SalesOrderItem.builder()
                    .salesOrder(salesOrder)
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .salePrice(itemReq.getSalePrice())
                    .build();

            salesOrder.getItems().add(orderItem);
        }

        salesOrder.setTotalAmount(runningTotal);
        SalesOrder saved = salesOrderRepository.save(salesOrder);
        auditLogService.logAction("CREATE_SALES_ORDER", "SalesOrder", saved.getId(), "Created SO-#" + saved.getId() + " for customer: " + customer.getName() + " ($" + runningTotal + ")");
        return mapToDto(saved);
    }

    @Transactional
    public SalesOrderDto cancelSalesOrder(Long id) {
        SalesOrder so = salesOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales Order not found with id: " + id));

        if (so.getStatus() == SalesOrderStatus.CANCELLED) {
            throw new IllegalArgumentException("Sales order is already cancelled");
        }

        so.setStatus(SalesOrderStatus.CANCELLED);
        SalesOrder updated = salesOrderRepository.save(so);
        auditLogService.logAction("CANCEL_SALES_ORDER", "SalesOrder", updated.getId(), "Cancelled SO-#" + updated.getId());
        return mapToDto(updated);
    }

    public SalesOrderDto mapToDto(SalesOrder so) {
        List<SalesOrderItemDto> itemDtos = so.getItems().stream().map(item -> {
            BigDecimal subtotal = item.getSalePrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            return SalesOrderItemDto.builder()
                    .id(item.getId())
                    .productId(item.getProduct().getId())
                    .productName(item.getProduct().getName())
                    .productSku(item.getProduct().getSku())
                    .quantity(item.getQuantity())
                    .salePrice(item.getSalePrice())
                    .subtotal(subtotal)
                    .build();
        }).collect(Collectors.toList());

        return SalesOrderDto.builder()
                .id(so.getId())
                .customerId(so.getCustomer().getId())
                .customerName(so.getCustomer().getName())
                .customerEmail(so.getCustomer().getEmail())
                .status(so.getStatus())
                .totalAmount(so.getTotalAmount())
                .createdBy(so.getCreatedBy())
                .createdAt(so.getCreatedAt())
                .items(itemDtos)
                .build();
    }
}
