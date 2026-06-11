package com.restaurant.order_service.service;

import com.restaurant.order_service.dto.*;
import com.restaurant.order_service.entity.*;
import com.restaurant.order_service.repository.*;
import jakarta.transaction.Transactional;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;
    @Autowired
    private MenuRepository menuRepository;

    @Autowired
    private TableRepository tableRepository;

    @Autowired
    private KotRepository kotRepository;

    @Autowired
    private KotItemRepository kotItemRepository;

    @Autowired
    private WaiterRepository waiterRepository;

    private OrderResponse mapToResponse(Order order) {

        OrderResponse response = new OrderResponse();

        response.setId(order.getId());
        response.setTableNumber(order.getTableNumber());
        response.setStatus(order.getStatus());
        response.setTotalAmount(order.getTotalAmount());
        response.setFinalAmount(order.getFinalAmount());
        response.setWaiterId(order.getWaiterId());
        response.setWaiterName(order.getWaiterName());
        response.setDiscount(order.getDiscount());
        response.setTaxAmount(order.getTaxAmount());
        response.setBillNumber(order.getBillNumber());

        // ✅ ADD THIS BLOCK
        if (order.getItems() != null) {
            List<OrderItemResponse> items = order.getItems().stream()
                    .map(item -> {
                        OrderItemResponse i = new OrderItemResponse();
                        i.setId(item.getId());
                        i.setItemName(item.getMenuItem().getItemName());
                        i.setQuantity(item.getQuantity());
                        i.setStatus(item.getStatus());
                        i.setPrice(item.getPrice());
                        return i;
                    })
                    .toList();

            response.setItems(items);
        }

        return response;
    }

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    private void updateOrderTotal(Order order) {
        double total = order.getItems().stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();

        //double itemsTotal= order.getTotalAmount();
        double cgst = total*0.085;
        double sgst = total*0.085;
        double tax = cgst+sgst;
        //double discountPercentage = discountRequest.getDiscountPercentage()!=null?discountRequest.getDiscountPercentage():0;

        double discountPercentage= order.getDiscount()!=null?order.getDiscount():0.0;
        double discountAmount;
        if(discountPercentage!=0){
            discountAmount= total*discountPercentage/100;
        }
        else{
            discountAmount=0.0;
        }

        double finalAmount = total+tax-discountAmount;
        order.setTaxAmount(tax);
        order.setDiscount(discountAmount);
        order.setFinalAmount(finalAmount);
        order.setTotalAmount(total);
    }

    public Order createOrder(Order order){
        //Order savedOrder = orderRepository.save(order);
        if(order==null){
            throw new RuntimeException("Order request cannot be null");
        }

        RestaurantTable table = getTable(order.getTableNumber());
        if(table.isOccupied()){
            throw new RuntimeException("Table is already occupied");
        }
        Waiter waiter = waiterRepository.findById(order.getWaiterId())
                        .orElseThrow(()->new RuntimeException("Waiter Not Found"));
        occupyTable(order.getTableNumber());
        order.setTableNumber(order.getTableNumber());
        order.setStatus("OPEN");
        order.setPaymentStatus("PENDING");
        order.setTotalAmount(0.0);
        order.setDiscount(0.0);
        order.setTaxAmount(0.0);
        order.setFinalAmount(0.0);
        order.setWaiterName(waiter.getName());
        order.setWaiterId(waiter.getId());
        return orderRepository.save(order);
    }


//    public void addItems(Long orderId, AddItemsRequest addItemsRequest){
//
//        Order order = orderRepository.findById(orderId)
//                .orElseThrow(() -> new RuntimeException("Order not found"));
//
//        List<OrderItem> orderItems = new ArrayList<>();
//
//        if (addItemsRequest.getAddItemRequests() == null) {
//            throw new RuntimeException("Items list cannot be null");
//        }
//
//        for (AddItemRequest req : addItemsRequest.getAddItemRequests()) {
//
//            Menu menu = menuRepository.findByMenuCode(req.getMenuCode())
//                    .orElseThrow(() -> new RuntimeException("Invalid menu code"));
//
//            OrderItem item = new OrderItem();
//
//            item.setOrder(order);
//            item.setMenuItem(menu);
//            item.setItemName(menu.getItemName());
//            item.setPrice(menu.getPrice());
//            item.setQuantity(req.getQuantity());
//            item.setStatus("PENDING");
//
//            orderItems.add(item);
//        }
//
//        ✅ Save items
//        orderItemRepository.saveAll(orderItems);
//
//        🔥 VERY IMPORTANT → attach items to order
//        order.getItems().addAll(orderItems);
//
//         🔥 Recalculate total
//        double total = order.getItems().stream()
//                .mapToDouble(i -> i.getPrice() * i.getQuantity())
//               .sum();
//
//        order.setTotalAmount(total);
//        updateOrderTotal(order);
//
//         🔥 Save updated order
//        orderRepository.save(order);
//    }

    @Transactional
    public void addItems(Long orderId, AddItemsRequest addItemsRequest) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        List<KotItemDto> deltaItems = new ArrayList<>();

        // 🧱 STEP 1: Update OrderItems + Build deltaItems
        for (AddItemRequest req : addItemsRequest.getAddItemRequests()) {

            Menu menu = menuRepository.findByMenuCode(req.getMenuCode())
                    .orElseThrow(() -> new RuntimeException("Invalid menu code"));

            Optional<OrderItem> existingItemOpt = order.getItems().stream()
                    .filter(i -> i.getMenuItem().getMenuCode().equals(req.getMenuCode()) &&
                            i.getComment().equalsIgnoreCase(req.getComment()))
                    .findFirst();

            if (existingItemOpt.isPresent()) {

                OrderItem existingItem = existingItemOpt.get();

                existingItem.setQuantity(existingItem.getQuantity() + req.getQuantity());
                orderItemRepository.save(existingItem);

                // ✅ Only NEW qty goes to kitchen
                deltaItems.add(new KotItemDto(
                        existingItem.getId(),
                        existingItem.getItemName(),
                        req.getQuantity(),
                        existingItem.getStatus(),
                        existingItem.getKitchen(),
                        existingItem.getComment()

                ));

            } else {

                OrderItem newItem = new OrderItem();
                newItem.setOrder(order);
                newItem.setMenuItem(menu);
                newItem.setItemName(menu.getItemName());
                newItem.setPrice(menu.getPrice());
                newItem.setQuantity(req.getQuantity());
                newItem.setStatus("PENDING");
                newItem.setKitchen(menu.getKitchen());
                newItem.setComment(req.getComment());

                orderItemRepository.save(newItem);

                deltaItems.add(new KotItemDto(
                        newItem.getId(),
                        newItem.getItemName(),
                        req.getQuantity(),
                        newItem.getStatus(),
                        newItem.getKitchen(),
                        newItem.getComment()

                ));
            }
        }

        // 🧱 STEP 2: Generate KOT number (sequence-based)
        int sequence = kotRepository.countByOrderId(orderId) + 1;
        String kotNumber = "KOT-" + orderId + "-" + sequence;

        // 🧱 STEP 3: Group items by kitchen
        Map<String, List<KotItemDto>> grouped =
                deltaItems.stream()
                        .collect(Collectors.groupingBy(KotItemDto::getKitchen));

        // 🧱 STEP 4: Create KOT per kitchen + KOT_ITEMS
        for (String kitchen : grouped.keySet()) {

            Kot kot = new Kot();
            kot.setKotNumber(kotNumber);
            kot.setOrder(order);
            kot.setType("NEW");
            kot.setStatus("PENDING");
            kot.setKitchen(kitchen);


            kotRepository.save(kot);

            for (KotItemDto item : grouped.get(kitchen)) {

                KotItem kotItem = new KotItem();
                kotItem.setKot(kot); // ✅ correct mapping
                kotItem.setItemName(item.getItemName());
                kotItem.setQuantity(item.getQuantity());
                kotItem.setKitchen(kitchen);
                kotItem.setStatus(item.getStatus());
                kotItem.setComment(item.getComment());

                kotItemRepository.save(kotItem);
            }

            // 🔥 Debug print (acts like KOT print)
            System.out.println("----KOT PRINT----");
            System.out.println("KOT: " + kotNumber);
            System.out.println("Kitchen: " + kitchen);

            for (KotItemDto item : grouped.get(kitchen)) {
                System.out.println(item.getItemName() + " x " + item.getQuantity());
            }
        }

        // 🧱 STEP 5: Recalculate order total
        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);

        double total = items.stream()
                .mapToDouble(i -> i.getPrice() * i.getQuantity())
                .sum();

        order.setTotalAmount(total);
        orderRepository.save(order);
    }

    public void     cancelItem(Long itemId, int cancelQty) {

        OrderItem item = orderItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        if (cancelQty <= 0) {
            throw new RuntimeException("Invalid cancel quantity");
        }

        if (cancelQty > item.getQuantity()) {
            throw new RuntimeException("Cancel qty exceeds existing qty");
        }

        // ✅ get order from item
        Order order = item.getOrder();

        // 🔥 reduce quantity
        item.setQuantity(item.getQuantity() - cancelQty);

        if (item.getQuantity() == 0) {
            item.setStatus("CANCELLED");
        }

        orderItemRepository.save(item);

        // 🔥 CREATE CANCEL KOT
        long sequence = kotRepository.countByOrderId(order.getId()) + 1;
        String kotNumber = "KOT-" + order.getId() + "-" + sequence;

        Kot kot = new Kot();
        kot.setKotNumber(kotNumber);
        kot.setOrder(order); // ✅ now works
        kot.setKitchen(item.getKitchen());
        kot.setType("CANCEL");
        kot.setStatus("PENDING");

        kotRepository.save(kot);

        // 🔥 CREATE KOT ITEM (VERY IMPORTANT - you missed this)
        KotItem kotItem = new KotItem();
        kotItem.setKot(kot);
        kotItem.setItemName(item.getItemName());
        kotItem.setQuantity(-cancelQty); // 🔥 NEGATIVE QTY
        kotItem.setKitchen(item.getKitchen());
        kotItem.setStatus("CANCELLED");

        kotItemRepository.save(kotItem);

        // 🔥 PRINT
        System.out.println("----- CANCEL KOT -----");
        System.out.println("KOT: " + kotNumber);
        System.out.println("Kitchen: " + item.getKitchen());
        System.out.println(item.getItemName() + " x -" + cancelQty);
    }


    public OrderResponse getOrderIdWithItems(Long orderId){
        Order order = orderRepository.findById(orderId)
                .orElseThrow(()->new RuntimeException("Order not found"));
        List<OrderItem> orderItems = orderItemRepository.findByOrderId(orderId);

        System.out.println("Items fetched: " + orderItems);

        OrderResponse orderResponse = new OrderResponse();

        orderResponse.setOrder(order);
        orderResponse.setOrderItems(orderItems);
        return orderResponse;
    }

    public OrderResponse getActiveOrderByTable(Integer tableNumber) {

        Optional<Order> orderOpt =
                orderRepository.findByTableNumberAndStatus(tableNumber, "OPEN");


        System.out.println("Order found: " + orderOpt.isPresent());

        if (orderOpt.isEmpty()) {
            return null;  // 👈 return null instead of exception
        }

        Order order = orderOpt.get();

        return mapToResponse(order);
    }

    public Order updateOrderStatus(Long orderId, String status){
        Order order = orderRepository.findById(orderId)
                .orElseThrow(()->new RuntimeException("Order not found"));

        if(status==null||status.isEmpty()){
            throw new RuntimeException("Status cannot be null");
        }

        if(order.getStatus().equals("Paid")){
            throw new RuntimeException("Already paid");
        }

        order.setStatus(status);
        return orderRepository.save(order);
    }

    private LocalDate calculateBusinessDate(LocalDateTime dateTime) {
        LocalTime businessStartTime = LocalTime.of(6, 0);

        if (dateTime.toLocalTime().isBefore(businessStartTime)) {
            return dateTime.toLocalDate().minusDays(1);
        }

        return dateTime.toLocalDate();
    }

    private String generateBillNumber(LocalDate businessDate) {

        Optional<Order> latestBill =
                orderRepository.findTopByBusinessDateAndBillNumberIsNotNullOrderByBillGeneratedAtDesc(
                        businessDate
                );

        int nextSequence = 1;

        if (latestBill.isPresent()) {
            String lastBillNumber = latestBill.get().getBillNumber();

            String[] parts = lastBillNumber.split("-");
            String lastSequence = parts[2];

            nextSequence = Integer.parseInt(lastSequence) + 1;
        }

        String datePart = businessDate.format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        return "BILL-" + datePart + "-" + String.format("%04d", nextSequence);
    }

    public OrderResponse generateBill(Long orderId, Double discount){
        Order order = orderRepository.findById(orderId)
                .orElseThrow(()-> new RuntimeException("Order not found"));

        List<OrderItem> orderItems = orderItemRepository.findByOrderId(orderId);

        double itemsTotal=0;
        for(OrderItem item : orderItems){
            itemsTotal+= item.getPrice()*item.getQuantity();
        }
        double cgst = itemsTotal*0.085;
        double sgst = itemsTotal*0.085;
        double tax = cgst+sgst;
        //double discountPercentage = discountRequest.getDiscountPercentage()!=null?discountRequest.getDiscountPercentage():0;

        double discountAmount = (itemsTotal*discount)/100;

        double finalAmount = itemsTotal+tax-discountAmount;
        order.setTotalAmount(itemsTotal);
        order.setTaxAmount(tax);
        order.setDiscount(discountAmount);
        order.setFinalAmount(finalAmount);
        order.setPaymentStatus("PENDING");
        order.setBusinessDate(calculateBusinessDate(LocalDateTime.now()));

        if (order.getBillNumber() == null) {

            LocalDate businessDate = order.getBusinessDate();

            if (businessDate == null) {
                businessDate = calculateBusinessDate(order.getCreatedAt());
                order.setBusinessDate(businessDate);
            }

            order.setBillNumber(generateBillNumber(businessDate));
            order.setBillGeneratedAt(LocalDateTime.now());
        }
        orderRepository.save(order);

        return mapToResponse(order);

    }

//    public List<Kot> getKitchenOrders(String kitchen){
//        return kotRepository.findByKitchenAndStatusInOrderByIdDesc(kitchen, List.of("PENDING", "PREPARING"));
//    }

    public OrderItem updateItemStatus(Long itemId, String status){
        OrderItem orderItem = orderItemRepository.findById(itemId)
                .orElseThrow(()->new RuntimeException("Item Not Found"));

        orderItem.setStatus(status);

        return orderItemRepository.save(orderItem);

    }

    public Order markOrderAsPaid(Long orderId, String paymentMode){
        Order order = orderRepository.findById(orderId)
                .orElseThrow(()-> new RuntimeException("Order not found"));

        if (order.getTotalAmount() == null || order.getTotalAmount() == 0) {
            throw new RuntimeException("Generate bill first");
        }

        //update statuses
        freeTable(order.getTableNumber());
        order.setPaymentStatus("PAID");
        order.setStatus("CLOSED");
        order.setPaymentMode(paymentMode);

        return orderRepository.save(order);
    }

    public Map<String, Object> getOrderById(Long orderId) {

        // 🔹 Fetch Order
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // 🔹 Fetch Items
        List<OrderItem> orderItems = orderItemRepository.findByOrderId(orderId);

        // 🔹 Prepare Response
        Map<String, Object> response = new HashMap<>();
        response.put("order", order);
        response.put("items", orderItems);

        return response;
    }

    @Transactional
    public void deleteOrderItem(Long itemId){
        OrderItem orderItem = orderItemRepository.findById(itemId)
                .orElseThrow(()-> new RuntimeException("Item Not Found"));

        //orderItemRepository.delete(orderItem);
        Order order = orderItem.getOrder();

        order.getItems().remove(orderItem);   // 🔥 THIS triggers delete
        updateOrderTotal(order);
        orderRepository.save(order);
    }

    public List<RestaurantTable> getAllTables() {
        List <RestaurantTable> tables = tableRepository.findAll();
        System.out.println("Tables: " + tables);
        return tables;
    }

    public RestaurantTable getTable(Integer tableNumber) {
        return tableRepository.findByTableNumber(tableNumber)
                .orElseThrow(() -> new RuntimeException("Invalid table number"));
    }

    public void occupyTable(Integer tableNumber) {
        RestaurantTable table = getTable(tableNumber);
        table.setOccupied(true);
        tableRepository.save(table);
    }

    public void freeTable(Integer tableNumber) {
        RestaurantTable table = getTable(tableNumber);
        table.setOccupied(false);
        tableRepository.save(table);
    }

    public void updateItemQuantity(Long itemId, int quantity){
        OrderItem item = orderItemRepository.findById(itemId)
                .orElseThrow(()->new RuntimeException("Item not Found"));
        item.setQuantity(quantity);
        orderItemRepository.save(item);

        Order order = item.getOrder();

        double total = order.getItems().stream()
                .mapToDouble(i->i.getPrice() * i.getQuantity())
                .sum();

        order.setTotalAmount(total);
        orderRepository.save(order);
    }

    public List<Order> getPaidOrdersByDate(LocalDate date){
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.atTime(23,59,59);

        return orderRepository.findByPaymentStatusAndCreatedAtBetween("PAID", start, end);
    }

//    public Map<String, Object> getSalesReport(LocalDate start, LocalDate end, String reportType,
//                                              String paymentStatus, String paymentMode) {
//
//
//        LocalDateTime startDt = start.atStartOfDay();
//        LocalDateTime endDt = end.atTime(23, 59, 59);
//
//        List<Order> orders = orderRepository
//                .findByPaymentStatusAndCreatedAtBetween("PAID", startDt, endDt);
//
//        if (!paymentStatus.equals("ALL")) {
//            orders = orders.stream()
//                    .filter(o -> paymentStatus.equals(o.getPaymentStatus()))
//                    .toList();
//        }
//
//        if (!paymentMode.equals("ALL")) {
//            orders = orders.stream()
//                    .filter(o -> paymentMode.equals(o.getPaymentMode()))
//                    .toList();
//        }
//
//        double totalSales = 0;
//
//        Map<String, Double> paymentMap = new HashMap<>();
//        Map<String, Integer> itemQty = new HashMap<>();
//        Map<String, Double> itemRevenue = new HashMap<>();
//
//        for (Order order : orders) {
//
//            totalSales += order.getTotalAmount();
//
//            // Payment mode
//            paymentMap.put(
//                    order.getPaymentMode(),
//                    paymentMap.getOrDefault(order.getPaymentMode(), 0.0)
//                            + order.getTotalAmount()
//            );
//
//            // Items
//            for (OrderItem item : order.getItems()) {
//
//                itemQty.put(
//                        item.getItemName(),
//                        itemQty.getOrDefault(item.getItemName(), 0)
//                                + item.getQuantity()
//                );
//
//                itemRevenue.put(
//                        item.getItemName(),
//                        itemRevenue.getOrDefault(item.getItemName(), 0.0)
//                                + item.getPrice() * item.getQuantity()
//                );
//            }
//        }
//
//        Map<String, Object> result = new HashMap<>();
//        result.put("totalSales", totalSales);
//        result.put("paymentBreakdown", paymentMap);
//        result.put("itemQty", itemQty);
//        result.put("itemRevenue", itemRevenue);
//
//        return result;
//    }

    public Map<String, Object> getSalesReport(
            LocalDate start,
            LocalDate end,
            String reportType,
            String paymentStatus,
            String paymentMode) {

        LocalDateTime startDt = start.atStartOfDay();
        LocalDateTime endDt = end.atTime(23, 59, 59);

        // 🔥 Fetch ALL orders (not only PAID)
        List<Order> orders = orderRepository
                .findByCreatedAtBetween(startDt, endDt);

        // 🔥 Filter by payment status
        if (!"ALL".equalsIgnoreCase(paymentStatus)) {
            orders = orders.stream()
                    .filter(o -> paymentStatus.equalsIgnoreCase(o.getPaymentStatus()))
                    .toList();
        }

        // 🔥 Filter by payment mode
        if (!"ALL".equalsIgnoreCase(paymentMode)) {
            if("OTHERS".equalsIgnoreCase(paymentMode)){
                orders = orders.stream()
                        .filter(o -> {
                            String mode = o.getPaymentMode();

                            return mode != null
                                    && !mode.equalsIgnoreCase("CASH")
                                    && !mode.equalsIgnoreCase("UPI")
                                    && !mode.equalsIgnoreCase("CARD");
                        })
                        .toList();
            }else {
                orders = orders.stream()
                        .filter(o -> paymentMode.equalsIgnoreCase(o.getPaymentMode()))
                        .toList();
            }
        }

        double totalSales = 0;

        Map<String, Double> paymentMap = new HashMap<>();
        Map<String, Integer> itemQty = new HashMap<>();
        Map<String, Double> itemRevenue = new HashMap<>();

        List<Map<String, Object>> billList = new ArrayList<>();

        for (Order order : orders) {

            double amount = order.getFinalAmount() != null
                    ? order.getFinalAmount()
                    : order.getTotalAmount();

            totalSales += amount;

            // 🔥 Payment Mode (avoid null key error)
            String payment = order.getPaymentMode();
            if (payment == null || payment.isBlank()) {
                payment = "UNPAID";
            }

            paymentMap.put(
                    payment,
                    paymentMap.getOrDefault(payment, 0.0) + amount
            );

            // 🔥 ITEM-WISE CALCULATION
            if ("ITEM_WISE".equalsIgnoreCase(reportType)) {
                for (OrderItem item : order.getItems()) {

                    String itemName = item.getItemName();
                    if (itemName == null || itemName.isBlank()) {
                        itemName = "UNKNOWN_ITEM";
                    }

                    itemQty.put(
                            itemName,
                            itemQty.getOrDefault(itemName, 0)
                                    + item.getQuantity()
                    );

                    itemRevenue.put(
                            itemName,
                            itemRevenue.getOrDefault(itemName, 0.0)
                                    + item.getPrice() * item.getQuantity()
                    );
                }
            }

            // 🔥 BILL-WISE DATA
            if ("BILL_WISE".equalsIgnoreCase(reportType)) {

                Map<String, Object> bill = new HashMap<>();

                bill.put("orderId", order.getId());
                bill.put("tableNumber", order.getTableNumber());
                bill.put("totalAmount", order.getTotalAmount());
                bill.put("finalAmount", order.getFinalAmount());
                bill.put("paymentStatus", order.getPaymentStatus());
                bill.put("paymentMode", payment);
                bill.put("createdAt", order.getCreatedAt());

                billList.add(bill);
            }
        }

        Map<String, Object> result = new HashMap<>();

        result.put("totalSales", totalSales);
        result.put("paymentBreakdown", paymentMap);

        // 🔥 Send only required data based on report type
        if ("ITEM_WISE".equalsIgnoreCase(reportType)) {
            result.put("itemQty", itemQty);
            result.put("itemRevenue", itemRevenue);
        }

        if ("BILL_WISE".equalsIgnoreCase(reportType)) {
            result.put("bills", billList);
        }

        return result;
    }

    public ByteArrayInputStream generateSalesReport(LocalDate date) throws Exception {

        List<Order> orders = getPaidOrdersByDate(date);

        Workbook workbook = new XSSFWorkbook();

        // =========================
        // Sheet 1: Bill-wise report
        // =========================
        Sheet sheet1 = workbook.createSheet("Bills");

        Row header = sheet1.createRow(0);
        header.createCell(0).setCellValue("Order ID");
        header.createCell(1).setCellValue("Table");
        header.createCell(2).setCellValue("Amount");
        header.createCell(3).setCellValue("Payment Mode");

        int rowIdx = 1;

        for (Order order : orders) {
            Row row = sheet1.createRow(rowIdx++);
            row.createCell(0).setCellValue(order.getId());
            row.createCell(1).setCellValue(order.getTableNumber());
            row.createCell(2).setCellValue(order.getTotalAmount());
            row.createCell(3).setCellValue(order.getPaymentMode());
        }

        // =========================
        // Sheet 2: Item-wise sales
        // =========================
        Sheet sheet2 = workbook.createSheet("Items");

        Map<String, Integer> itemQtyMap = new HashMap<>();
        Map<String, Double> itemRevenueMap = new HashMap<>();

        for (Order order : orders) {
            for (OrderItem item : order.getItems()) {

                itemQtyMap.put(
                        item.getItemName(),
                        itemQtyMap.getOrDefault(item.getItemName(), 0) + item.getQuantity()
                );

                itemRevenueMap.put(
                        item.getItemName(),
                        itemRevenueMap.getOrDefault(item.getItemName(), 0.0)
                                + (item.getPrice() * item.getQuantity())
                );
            }
        }

        Row itemHeader = sheet2.createRow(0);
        itemHeader.createCell(0).setCellValue("Item");
        itemHeader.createCell(1).setCellValue("Total Qty");
        itemHeader.createCell(2).setCellValue("Revenue");

        int itemRow = 1;

        for (String itemName : itemQtyMap.keySet()) {
            Row row = sheet2.createRow(itemRow++);
            row.createCell(0).setCellValue(itemName);
            row.createCell(1).setCellValue(itemQtyMap.get(itemName));
            row.createCell(2).setCellValue(itemRevenueMap.get(itemName));
        }

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        workbook.write(out);
        workbook.close();

        return new ByteArrayInputStream(out.toByteArray());
    }

    public List<ReadyOrderResponse> getReadyOrders() {

//        List<OrderItem> items = orderItemRepository.findByStatus("READY");
//
//        Map<Long, List<OrderItem>> grouped = items.stream()
//                .collect(Collectors.groupingBy(i -> i.getOrder().getId()));
//
//        List<ReadyOrderResponse> response = new ArrayList<>();
//
//        for (Long orderId : grouped.keySet()) {
//
//            List<OrderItem> orderItems = grouped.get(orderId);
//            Order order = orderItems.get(0).getOrder();
//
//            List<KotItemDto> itemDtos = orderItems.stream()
//                    .map(i -> new KotItemDto(i.getId(),i.getItemName(), i.getQuantity(), i.getStatus()))
//                    .toList();
//
//            response.add(new ReadyOrderResponse(
//                    order.getId(),
//                    order.getTableNumber(),
//                    itemDtos
//            ));
//        }
//
//        return response;

        List<KotItem> readyItems = kotItemRepository.findByStatusOrderByIdDesc("READY");

        Map<Long, List<KotItem>> grouped = readyItems.stream()
                .collect(Collectors.groupingBy(i->i.getKot().getOrder().getId()));

        List<ReadyOrderResponse> response = new ArrayList<>();

        for (Map.Entry<Long, List<KotItem>> entry : grouped.entrySet()) {

            List<KotItem> items = entry.getValue();
            Order order = items.get(0).getKot().getOrder();

            List<KotItemDto> itemDtos = items.stream()
                    .map(item -> new KotItemDto(
                            item.getId(),
                            item.getItemName(),
                            item.getQuantity(),
                            item.getStatus(),
                            item.getComment()
                    ))
                    .toList();

            response.add(new ReadyOrderResponse(
                    order.getId(),
                    order.getTableNumber(),
                    itemDtos
            ));
        }

        return response;
    }

    @Transactional
    public void markKotItemServed(Long kotItemId) {
        KotItem kotItem = kotItemRepository.findById(kotItemId)
                .orElseThrow(() -> new RuntimeException("KOT item not found"));

        kotItem.setStatus("SERVED");
        kotItemRepository.save(kotItem);

        OrderItem orderItem = kotItem.getOrderItem();

        if (orderItem != null) {
            orderItem.setStatus("SERVED");
            orderItemRepository.save(orderItem);
        }
    }

    public List<BillReportResponse> getBillReport(LocalDate startDate, LocalDate endDate) {

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(23, 59, 59);

        List<Order> orders =
                orderRepository.findByPaymentStatusAndBillGeneratedAtBetweenOrderByBillGeneratedAtDesc(
                        "PAID",
                        start,
                        end
                );

        return orders.stream().map(order -> {
            BillReportResponse dto = new BillReportResponse();

            dto.setOrderId(order.getId());
            dto.setBillNumber(order.getBillNumber());
            dto.setBillGeneratedAt(order.getBillGeneratedAt());
            dto.setTableNumber(order.getTableNumber());
            dto.setWaiterName(order.getWaiterName());
            dto.setBillTotal(order.getFinalAmount());
            dto.setPaymentMode(order.getPaymentMode());

            return dto;
        }).toList();
    }

//    public List<KotResponse> getKotsByKitchen(String kitchen) {
//
//        List<Kot> kots = kotRepository
//                .findByKitchenAndStatusOrderByCreatedAtDesc(kitchen, "PENDING");
//
//        return kots.stream().map(kot -> {
//
//            List<KotItemResponse> items = kotItemRepository
//                    .findByKotId(kot.getId())
//                    .stream()
//                    .map(i -> new KotItemResponse(i.getItemName(), i.getQuantity()))
//                    .toList();
//
//            return new KotResponse(
//                    kot.getId(),
//                    kot.getKotNumber(),
//                    kot.getType(),
//                    kot.getOrder().getTableNumber(),
//                    items
//            );
//
//        }).toList();
//    }
}




