package com.restaurant.order_service.dto;

import lombok.Data;

@Data
public class GenerateBillRequest {
    private Double discountPercentage;
}
