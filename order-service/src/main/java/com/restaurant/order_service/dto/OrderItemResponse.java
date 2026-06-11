package com.restaurant.order_service.dto;

import lombok.Data;

@Data
public class OrderItemResponse {

    private Long id;
    private String itemName;
    private Integer quantity;
    private String status;
    private Double price;
}
