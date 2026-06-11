package com.restaurant.order_service.repository;

import com.restaurant.order_service.entity.Waiter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WaiterRepository extends JpaRepository<Waiter, Long> {
    List<Waiter> findByActiveTrueOrderByNameAsc();
}
