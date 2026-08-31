package com.inventory.management.repository;

import com.inventory.management.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {

    @Query("SELECT DISTINCT so FROM SalesOrder so " +
           "LEFT JOIN FETCH so.customer c " +
           "LEFT JOIN FETCH so.items item " +
           "LEFT JOIN FETCH item.product " +
           "ORDER BY so.createdAt DESC")
    List<SalesOrder> findAllWithDetails();

    @Query("SELECT COALESCE(SUM(so.totalAmount), 0) FROM SalesOrder so WHERE so.status = com.inventory.management.entity.SalesOrderStatus.COMPLETED")
    java.math.BigDecimal calculateTotalRevenue();
}

