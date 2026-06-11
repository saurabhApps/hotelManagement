package com.restaurant.order_service.dto;

import lombok.Data;

import java.util.List;

@Data
public class AddItemsRequest {
    private List<AddItemRequest> addItemRequests;
}
