package com.inventory.management.repository;

import com.inventory.management.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    @Query("SELECT DISTINCT po FROM PurchaseOrder po " +
           "LEFT JOIN FETCH po.supplier s " +
           "LEFT JOIN FETCH po.items item " +
           "LEFT JOIN FETCH item.product " +
           "ORDER BY po.createdAt DESC")
    List<PurchaseOrder> findAllWithDetails();
}
