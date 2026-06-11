package com.restaurant.order_service.controller;

import com.restaurant.order_service.dto.KotReportResponse;
import com.restaurant.order_service.service.KotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class KotController {

    @Autowired
    private KotService kotService;

    // 🔥 GET KOTs by kitchen
    @GetMapping("/kot")
    public ResponseEntity<?> getKots(@RequestParam String kitchen) {
        return ResponseEntity.ok(kotService.getKots(kitchen));
    }

    // 🔥 START
    @PutMapping("/kot/{id}/start")
    public ResponseEntity<?> startKot(@PathVariable Long id) {
        kotService.startKot(id);
        return ResponseEntity.ok("KOT started");
    }

    // 🔥 READY
    @PutMapping("/kot/{id}/ready")
    public ResponseEntity<?> markReady(@PathVariable Long id) {
        kotService.markReady(id);
        return ResponseEntity.ok("KOT ready");
    }

    @PutMapping("/kot/items/{id}/status")
    public ResponseEntity<?> updateKotItemStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        kotService.updateKotItemStatus(id, status);
        return ResponseEntity.ok("Updated");
    }

    @GetMapping("/{orderId}/kots")
    public ResponseEntity<List<KotReportResponse>> getKotsByOrder(
            @PathVariable Long orderId
    ) {
        return ResponseEntity.ok(
                kotService.getKotsByOrder(orderId)
        );
    }
}
