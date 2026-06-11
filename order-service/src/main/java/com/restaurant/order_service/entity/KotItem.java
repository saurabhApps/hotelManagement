package com.restaurant.order_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name="kot_item")
public class KotItem {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        private String itemName;
        private int quantity;
        private String kitchen;
        private String status;

        @ManyToOne
        @JoinColumn(name = "kot_id")
        private Kot kot;

        @Column(length =500)
        private String comment;

        @ManyToOne
        @JoinColumn(name="order_item_id")
        private OrderItem orderItem;

    }
