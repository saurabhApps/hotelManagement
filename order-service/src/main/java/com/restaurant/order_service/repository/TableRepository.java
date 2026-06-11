package com.restaurant.order_service.repository;

import com.restaurant.order_service.entity.RestaurantTable;
import jakarta.persistence.Table;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TableRepository extends JpaRepository<RestaurantTable,Long> {
    Optional<RestaurantTable> findByTableNumber(Integer tableNumber);

    List<RestaurantTable> findByOccupied(boolean occupied);
}
