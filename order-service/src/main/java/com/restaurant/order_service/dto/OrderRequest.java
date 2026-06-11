package com.restaurant.order_service.dto;

import com.restaurant.order_service.entity.Order;
import com.restaurant.order_service.entity.OrderItem;
import lombok.Data;

import java.util.List;

@Data
public class OrderRequest {
    private Order order;
    private List<OrderItem> orderItemList;
}
