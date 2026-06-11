package com.restaurant.order_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name="menu")
public class Menu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String menuCode;

    @Column(name="item_name")
    private String itemName;
    private Double price;

    private String kitchen;



}
