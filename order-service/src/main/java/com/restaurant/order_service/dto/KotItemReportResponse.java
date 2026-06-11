package com.restaurant.order_service.dto;

import lombok.Data;

@Data
public class KotItemReportResponse {
    private String itemName;
    private Integer quantity;
    private String comment;
    private String status;
}
