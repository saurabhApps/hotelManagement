package com.restaurant.order_service.service;

import com.restaurant.order_service.dto.AddMenuItemRequest;
import com.restaurant.order_service.entity.Menu;
import com.restaurant.order_service.repository.MenuRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MenuService {

    private final MenuRepository menuRepository;

    public MenuService(MenuRepository menuRepository){
        this.menuRepository=menuRepository;
    }

    public List<Menu> getMenu(){
        return menuRepository.findAll();
    }

    public void addNewItems(AddMenuItemRequest addMenuItemRequest){

        if (menuRepository.findByMenuCode(addMenuItemRequest.getMenuCode()).isPresent()) {
            throw new RuntimeException("Menu code already exists");
        }
        if (addMenuItemRequest.getPrice() <= 0) {
            throw new RuntimeException("Invalid price");
        }

        Menu menu  = new Menu();
        menu.setMenuCode(addMenuItemRequest.getMenuCode());
        menu.setItemName(addMenuItemRequest.getItemName());
        menu.setPrice(addMenuItemRequest.getPrice());
        menu.setKitchen(addMenuItemRequest.getKitchen());
        menuRepository.save(menu);
    }

    public void updateMenuItem(String menuCode, AddMenuItemRequest addMenuItemRequest){
        Menu menu = menuRepository.findByMenuCode(menuCode)
                .orElseThrow(()-> new RuntimeException("Menu Item Not Found"));

        menu.setItemName(addMenuItemRequest.getItemName());
        menu.setPrice(addMenuItemRequest.getPrice());

        menuRepository.save(menu);
    }

    public void deleteMenuItem(String menuCode){
        Menu menu = menuRepository.findByMenuCode(menuCode)
                .orElseThrow(()-> new RuntimeException("Menu Item Not Found"));

        menuRepository.delete(menu);
    }



}
