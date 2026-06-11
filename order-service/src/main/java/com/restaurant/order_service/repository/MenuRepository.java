package com.restaurant.order_service.repository;

import com.restaurant.order_service.entity.Menu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MenuRepository extends JpaRepository<Menu, String> {

    Optional<Menu> findByMenuCode(String menuCode);
}
