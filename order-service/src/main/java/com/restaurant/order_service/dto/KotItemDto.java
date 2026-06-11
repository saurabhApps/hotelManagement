package com.restaurant.order_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class KotItemDto {
    private Long id;
    private String itemName;
    private int quantity;
    private String status;
    private String kitchen;
    private String comment;


    public KotItemDto(Long id, String itemName, int quantity, String status, String comment) {
        this.id=id;
        this.itemName=itemName;
        this.quantity=quantity;
        this.status=status;
        this.comment = comment;
    }
}
