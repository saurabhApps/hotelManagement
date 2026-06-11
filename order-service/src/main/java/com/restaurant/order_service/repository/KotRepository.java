package com.restaurant.order_service.repository;

import com.restaurant.order_service.entity.Kot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface KotRepository extends JpaRepository<Kot, Long> {
    List<Kot> findByKitchenAndStatusOrderByCreatedAtDesc(String kitchen, String status);
    int countByOrderId(Long orderId);

    //List<Kot> findByKitchenAndStatusInOrderByIdDesc(String kitchen, List<String> statuses);

    @Query("""
        SELECT k FROM Kot k 
        WHERE TRIM(UPPER(k.kitchen)) = TRIM(UPPER(:kitchen))
        AND k.status IN :statuses
        ORDER BY k.id DESC
        """)
    List<Kot> findActiveKots(
            @Param("kitchen") String kitchen, @Param("statuses") List<String> statuses
            );

    List<Kot> findByOrderIdOrderByCreatedAtAsc(Long orderId);
}
