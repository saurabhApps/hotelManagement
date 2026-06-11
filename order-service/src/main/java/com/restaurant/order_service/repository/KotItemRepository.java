package com.restaurant.order_service.repository;

import com.restaurant.order_service.dto.KotItemDto;
import com.restaurant.order_service.entity.KotItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface KotItemRepository extends JpaRepository<KotItem, Long> {
    List<KotItemDto> findByKotId(Long kotId);
    List<KotItem> findByStatusOrderByIdDesc(String status);
}
