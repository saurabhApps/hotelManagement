package com.restaurant.order_service.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BillReportResponse {
    private Long orderId;
    private String billNumber;
    private LocalDateTime billGeneratedAt;
    private Integer tableNumber;
    private String waiterName;
    private Double billTotal;
    private String paymentMode;
}
