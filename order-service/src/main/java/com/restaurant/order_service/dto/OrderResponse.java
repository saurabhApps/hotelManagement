package com.restaurant.order_service.dto;

import com.restaurant.order_service.entity.Order;
import com.restaurant.order_service.entity.OrderItem;
import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class OrderResponse {
    private Order order;
    private List<OrderItem> orderItems;
    private Long id;
    private Integer tableNumber;
    private String status;
    private Double totalAmount;
    private Double finalAmount;
    private String waiterName;
    private Long waiterId;
    private Double discount;
    private Double taxAmount;
    private String billNumber;

    private List<OrderItemResponse> items;
}
