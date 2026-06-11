package com.restaurant.order_service.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class KotReportResponse {

    private String kotNumber;
    private String kitchen;
    private String type;
    private String status;
    private LocalDateTime createdAt;

    private List<KotItemReportResponse> items;
}
