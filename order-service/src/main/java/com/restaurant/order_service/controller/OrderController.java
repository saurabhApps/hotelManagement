package com.restaurant.order_service.controller;

import com.restaurant.order_service.dto.*;
import com.restaurant.order_service.entity.Menu;
import com.restaurant.order_service.entity.Order;
import com.restaurant.order_service.entity.OrderItem;
import com.restaurant.order_service.entity.RestaurantTable;
import com.restaurant.order_service.repository.MenuRepository;
import com.restaurant.order_service.repository.TableRepository;
import com.restaurant.order_service.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;
    @Autowired
    private MenuRepository menuRepository;
    @Autowired
    private TableRepository tableRepository;

    @PostMapping
    public Order createOrder(@RequestBody Order order){
        System.out.println(order);
        return orderService.createOrder(order);
    }

    @PostMapping("/{orderId}/items")
    public String addItems(@PathVariable Long orderId, @RequestBody AddItemsRequest request){
        orderService.addItems(orderId, request);
        return "Items added successfully";
    }

    @PutMapping("items/{itemId}/cancel")
    public String canceItem(@PathVariable Long itemId, @RequestParam int quantity){
        orderService.cancelItem(itemId, quantity);
        return "Item cancelled";
    }

    @GetMapping("/table/{tableNumber}")
    public ResponseEntity<OrderResponse> getOrderByTable(@PathVariable Integer tableNumber) {

        OrderResponse order = orderService.getActiveOrderByTable(tableNumber);

        if(order==null){
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(order);

//        if (response == null) {
//            return ResponseEntity.status(404).body("No active order");
//        }

//        Map<String, Object> result = new HashMap<>();
//        result.put("order", response);
//
//        return ResponseEntity.ok(result);
    }

    @PutMapping("/{orderId}/status")
    public Order updateStatus(@PathVariable Long orderId, @RequestBody UpdateStatusRequest updateStatusRequest){
        return orderService.updateOrderStatus(orderId,updateStatusRequest.getStatus());
    }

    @PutMapping("/{orderId}/bill")
    public OrderResponse generateBill(@PathVariable Long orderId, @RequestParam double discount){
        return orderService.generateBill(orderId, discount);
    }

//    @GetMapping("/kitchen/orders")
//    public ResponseEntity<?> getKitchenOrders(@RequestParam String kitchen){
//        return ResponseEntity.ok(orderService.getKitchenOrders(kitchen));
//    }

    @GetMapping("/reports/bills")
    public ResponseEntity<List<BillReportResponse>> getBillReport(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate
    ) {
        return ResponseEntity.ok(orderService.getBillReport(startDate, endDate));
    }

    @GetMapping("/ready")
    public ResponseEntity<?> getReadyOrders() {
        return ResponseEntity.ok(orderService.getReadyOrders());
    }

    @PutMapping("/items/{itemId}/status")
    public OrderItem updateItemStatus(@PathVariable Long itemId, @RequestParam String status){
        return orderService.updateItemStatus(itemId,status);
    }

    @PostMapping("/menu")
    public Menu createMenu(@RequestBody Menu menu){
        return menuRepository.save(menu);
    }

    @PutMapping("/{orderId}/pay")
    public ResponseEntity<?> markAsPaid(@PathVariable Long orderId,
                                        @RequestBody Map<String, String> body){
        String paymentMode = body.get("paymentMode");
        orderService.markOrderAsPaid(orderId, paymentMode);
        return ResponseEntity.ok("Payment Done");

    }

    @GetMapping("/{orderId:\\d+}")
    public Map<String, Object> getOrder(@PathVariable Long orderId) {
        return orderService.getOrderById(orderId);
    }

    @DeleteMapping("/items/{itemId}")
    public String deleteItem(@PathVariable Long itemId){
        orderService.deleteOrderItem(itemId);

        return "Item deleted successfully";
    }

    @GetMapping("/tables")
    public List<RestaurantTable> getAllTables(){
        return orderService.getAllTables();
    }

    @PutMapping("/items/{itemId}")
    public void updateItemQuantity(@PathVariable Long itemId, @RequestBody Map<String, Integer> body){
        orderService.updateItemQuantity(itemId, body.get("quantity"));
    }

    @GetMapping("/reports/sales")
    public ResponseEntity<?> getReport(
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(defaultValue = "ITEM_WISE") String reportType,
            @RequestParam(defaultValue = "ALL") String paymentStatus,
            @RequestParam(defaultValue = "ALL") String paymentMode) {
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        return ResponseEntity.ok(
                orderService.getSalesReport( start, end , reportType, paymentStatus, paymentMode
                )
        );
    }



    @GetMapping("/reports/sales/download")
    public ResponseEntity<InputStreamResource> downloadReport(
            @RequestParam String date) throws Exception {

        LocalDate localDate = LocalDate.parse(date);

        ByteArrayInputStream stream = orderService.generateSalesReport(localDate);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=sales_report.xlsx")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(stream));
    }

//    @GetMapping("/kots")
//    public List<KotResponse> getKots(@RequestParam String kitchen) {
//        return orderService.getKotsByKitchen(kitchen);
//    }

    @PutMapping("/ready/kot-items/{kotItemId}/served")
    public ResponseEntity<String> markKotItemServed(@PathVariable Long kotItemId) {
        orderService.markKotItemServed(kotItemId);
        return ResponseEntity.ok("Item marked as served");
    }
}

