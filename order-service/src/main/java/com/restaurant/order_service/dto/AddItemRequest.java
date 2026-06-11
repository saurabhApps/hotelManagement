package com.restaurant.order_service.dto;

import com.restaurant.order_service.entity.OrderItem;
import lombok.Data;

import java.util.List;

@Data
public class AddItemRequest {
    private String menuCode;
    private Integer quantity;
    private String comment;
}
