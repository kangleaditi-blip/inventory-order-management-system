package com.inventory.management.service;

import com.inventory.management.dto.DashboardSummaryDto;
import com.inventory.management.dto.ProductDto;
import com.inventory.management.dto.PurchaseOrderDto;
import com.inventory.management.dto.SalesOrderDto;
import com.inventory.management.repository.CustomerRepository;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.SalesOrderRepository;
import com.inventory.management.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final ProductService productService;
    private final SalesOrderService salesOrderService;
    private final PurchaseOrderService purchaseOrderService;

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary() {
        long totalProducts = productRepository.count();
        List<ProductDto> lowStockProducts = productService.getProducts(null, null, true);
        long lowStockCount = lowStockProducts.size();
        long totalCustomers = customerRepository.count();
        long totalSuppliers = supplierRepository.count();

        BigDecimal totalRevenue = salesOrderRepository.calculateTotalRevenue();
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        List<SalesOrderDto> recentSalesOrders = salesOrderService.getAllSalesOrders().stream()
                .limit(5)
                .collect(Collectors.toList());

        List<PurchaseOrderDto> recentPurchaseOrders = purchaseOrderService.getAllPurchaseOrders().stream()
                .limit(5)
                .collect(Collectors.toList());

        return DashboardSummaryDto.builder()
                .totalProducts(totalProducts)
                .lowStockCount(lowStockCount)
                .lowStockProducts(lowStockProducts)
                .totalCustomers(totalCustomers)
                .totalSuppliers(totalSuppliers)
                .totalRevenue(totalRevenue)
                .recentSalesOrders(recentSalesOrders)
                .recentPurchaseOrders(recentPurchaseOrders)
                .build();
    }
}
