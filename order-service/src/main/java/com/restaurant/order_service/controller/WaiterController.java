package com.restaurant.order_service.controller;

import com.restaurant.order_service.entity.Waiter;
import com.restaurant.order_service.repository.WaiterRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/waiters")
public class WaiterController {
    private final WaiterRepository waiterRepository;

    public WaiterController(WaiterRepository waiterRepository) {
        this.waiterRepository = waiterRepository;
    }

    @GetMapping
    public List<Waiter> getActiveWaiters() {
        return waiterRepository.findByActiveTrueOrderByNameAsc();
    }

    @PostMapping
    public Waiter addWaiter(@RequestBody Waiter waiter) {
        waiter.setActive(true);
        return waiterRepository.save(waiter);
    }

    @DeleteMapping("/{id}")
    public void deleteWaiter(@PathVariable Long id) {
        Waiter waiter = waiterRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Waiter not found"));

        waiter.setActive(false); // soft delete
        waiterRepository.save(waiter);
    }
}
