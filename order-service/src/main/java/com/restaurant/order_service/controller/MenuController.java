package com.restaurant.order_service.controller;

import com.restaurant.order_service.dto.AddMenuItemRequest;
import com.restaurant.order_service.entity.Menu;
import com.restaurant.order_service.service.MenuService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/menu")
public class MenuController {
    private final MenuService menuService;

    public MenuController(MenuService menuService){
        this.menuService=menuService;
    }

    @GetMapping
    public List<Menu> getMenu(){
        System.out.println("Entered MenuController");
        return menuService.getMenu();
    }

    @PostMapping("/addNewItem")
    public String addMenuItem(@RequestBody AddMenuItemRequest addMenuItemRequest){
        menuService.addNewItems(addMenuItemRequest);
        return "Items added Successfully";
    }

    @PutMapping("/{menuCode}")
    public String updateMenuItem(@PathVariable String menuCode, @RequestBody AddMenuItemRequest addMenuItemRequest){
        menuService.updateMenuItem(menuCode, addMenuItemRequest);
        return "Menu Item updated Successfully";
    }

    @DeleteMapping("/{menuCode}")
    public String deleteMenuItem(@PathVariable String menuCode){
        menuService.deleteMenuItem(menuCode);
        return "Item deleted successfully";
    }


}
