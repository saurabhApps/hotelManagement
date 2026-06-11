package com.restaurant.order_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ReadyOrderResponse {
    private Long orderId;
    private int tableNumber;
    private List<KotItemDto> items;
}
