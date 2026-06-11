package com.restaurant.order_service.dto;

import lombok.Data;

@Data
public class AddMenuItemRequest {
    private String menuCode;
    private String itemName;
    private Double price;
    private String menu;
    private String kitchen;
}
