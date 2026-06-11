package com.restaurant.order_service.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name="orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String orderType;
    private Integer tableNumber;
    private String status;
    private Double totalAmount;
    private Double taxAmount;
    private Double discount;
    private Double finalAmount;
    private String paymentStatus;
    private String paymentMode;
    @Column(name="waiter_name")
    private String waiterName;
    @Column(name="waiter_id")
    private Long waiterId;
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name="business_date")
    private LocalDate businessDate;

    @Column(name="billNumber")
    private String billNumber;

    @Column(name = "bill_generated_at")
    private LocalDateTime billGeneratedAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<OrderItem> items = new ArrayList<>();
}
