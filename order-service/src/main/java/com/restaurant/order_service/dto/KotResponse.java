package com.restaurant.order_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class KotResponse {
    private Long id;
    private String kotNumber;
    private String kitchen;
    private String status;
    private String type;
    //private int tableNumber;
    private List<KotItemDto> items;
    //private List<KotItemResponse> items;
}
