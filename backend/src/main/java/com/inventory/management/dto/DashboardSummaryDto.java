package com.inventory.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDto {
    private long totalProducts;
    private long lowStockCount;
    private List<ProductDto> lowStockProducts;
    private long totalCustomers;
    private long totalSuppliers;
    private BigDecimal totalRevenue;
    private List<SalesOrderDto> recentSalesOrders;
    private List<PurchaseOrderDto> recentPurchaseOrders;
}
