package com.restaurant.order_service.repository;

import com.restaurant.order_service.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long>{
    Optional<Order> findByTableNumberAndStatus(Integer tableNumber, String status);

    List<Order> findByPaymentStatusAndCreatedAtBetween(String status,
                                                LocalDateTime start, LocalDateTime end);

    List<Order> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    Optional<Order> findTopByBusinessDateAndBillNumberIsNotNullOrderByBillGeneratedAtDesc(
            LocalDate businessDate
    );

    List<Order> findByBillGeneratedAtBetweenOrderByBillGeneratedAtDesc(
            LocalDateTime start,
            LocalDateTime end
    );

    List<Order> findByPaymentStatusAndBillGeneratedAtBetweenOrderByBillGeneratedAtDesc(
            String paymentStatus,
            LocalDateTime start,
            LocalDateTime end
    );
}
