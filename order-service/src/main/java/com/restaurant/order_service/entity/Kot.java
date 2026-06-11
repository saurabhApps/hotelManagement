package com.restaurant.order_service.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;


@Data
@Entity
@Table(name ="kot")
public class Kot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String kotNumber;
    //private Long orderId;
    private String kitchen;
    private String type;
    private String status;
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Order order;

    @OneToMany(mappedBy = "kot", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<KotItem> items;
}
