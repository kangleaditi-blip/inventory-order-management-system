package com.inventory.management.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupplierDto {
    private Long id;
    private String name;
    private String contactEmail;
    private String phone;
    private String address;
    private LocalDateTime createdAt;
}
