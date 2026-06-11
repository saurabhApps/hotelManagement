package com.restaurant.order_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name="waiters")
public class Waiter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Boolean active;
}
