package com.restaurant.order_service.service;

import com.restaurant.order_service.dto.*;
import com.restaurant.order_service.entity.Kot;
import com.restaurant.order_service.entity.KotItem;
import com.restaurant.order_service.entity.OrderItem;
import com.restaurant.order_service.repository.KotItemRepository;
import com.restaurant.order_service.repository.KotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KotService {

    @Autowired
    private KotRepository kotRepository;

    @Autowired
    private KotItemRepository kotItemRepository;


    public List<KotResponse> getKots(String kitchen) {

        List<Kot> kots = kotRepository.findActiveKots(
                kitchen,
                List.of("PENDING", "PREPARING")
        );

        System.out.println("Kitchen: " + kitchen);
        System.out.println("KOT count: " + kots.size());

        return kots.stream().map(kot -> new KotResponse(
                kot.getId(),
                kot.getKotNumber(),
                kot.getKitchen(),
                kot.getStatus(),
                kot.getType(),

                kot.getItems().stream()
                        .map(i -> new KotItemDto(i.getId(),i.getItemName(), i.getQuantity(),i.getStatus(), i.getComment()))
                        .toList()
        )).toList();
    }

    // 🔥 START COOKING
    public void startKot(Long id) {
        Kot kot = kotRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("KOT not found"));

        kot.setStatus("PREPARING");
        kotRepository.save(kot);
    }

    // 🔥 MARK READY
    public void markReady(Long id) {
        Kot kot = kotRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("KOT not found"));

        kot.setStatus("READY");
        kotRepository.save(kot);
    }

    public void updateKotItemStatus(Long id, String status) {

        KotItem item = kotItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        item.setStatus(status);

        kotItemRepository.save(item); // 🔥 must

        // 🔥 OPTIONAL (sync OrderItem)
//        OrderItem orderItem = item.getOrderItem();
//
//        if (orderItem != null) {
//
//            boolean allReady = orderItem.getKotItems().stream()
//                    .allMatch(i -> "READY".equals(i.getStatus()));
//
//            if (allReady) {
//                orderItem.setStatus("READY");
//            }
//
//            orderItemRepository.save(orderItem);
//        }
    }

    public List<KotReportResponse> getKotsByOrder(Long orderId) {

        List<Kot> kots =
                kotRepository.findByOrderIdOrderByCreatedAtAsc(orderId);

        return kots.stream().map(kot -> {

            KotReportResponse dto = new KotReportResponse();

            dto.setKotNumber(kot.getKotNumber());
            dto.setKitchen(kot.getKitchen());
            dto.setType(kot.getType());
            dto.setStatus(kot.getStatus());
            dto.setCreatedAt(kot.getCreatedAt());

            dto.setItems(
                    kot.getItems().stream().map(item -> {

                        KotItemReportResponse itemDto =
                                new KotItemReportResponse();

                        itemDto.setItemName(item.getItemName());
                        itemDto.setQuantity(item.getQuantity());
                        itemDto.setComment(item.getComment());
                        itemDto.setStatus(item.getStatus());

                        return itemDto;

                    }).toList()
            );

            return dto;

        }).toList();
    }
}
