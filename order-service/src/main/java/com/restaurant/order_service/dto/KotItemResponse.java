package com.restaurant.order_service.dto;

import jakarta.persistence.Access;
import lombok.AllArgsConstructor;

@AllArgsConstructor
public class KotItemResponse {
    private String itemName;
    private int quantity;
}
