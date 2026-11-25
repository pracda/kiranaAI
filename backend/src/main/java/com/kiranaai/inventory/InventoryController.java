package com.kiranaai.inventory;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.inventory.dto.InventoryDtos.CategoryResponse;
import com.kiranaai.inventory.dto.InventoryDtos.CreateCategoryRequest;
import com.kiranaai.inventory.dto.InventoryDtos.CreateProductRequest;
import com.kiranaai.inventory.dto.InventoryDtos.MovementResponse;
import com.kiranaai.inventory.dto.InventoryDtos.ProductResponse;
import com.kiranaai.inventory.dto.InventoryDtos.RecordMovementRequest;
import com.kiranaai.inventory.dto.InventoryDtos.UpdateProductRequest;
import com.kiranaai.security.AppUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class InventoryController {

    private final InventoryService service;

    public InventoryController(InventoryService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    // --- categories ---

    @GetMapping("/product-categories")
    public List<CategoryResponse> listCategories() {
        return service.listCategories(business()).stream().map(CategoryResponse::from).toList();
    }

    @PostMapping("/product-categories")
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CreateCategoryRequest req) {
        CategoryResponse body = CategoryResponse.from(service.createCategory(business(), req));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    // --- products ---

    @GetMapping("/products")
    public List<ProductResponse> listProducts() {
        return service.listProducts(business()).stream().map(ProductResponse::from).toList();
    }

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody CreateProductRequest req) {
        Product created = service.createProduct(business(), principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ProductResponse.from(created));
    }

    @GetMapping("/products/{id}")
    public ProductResponse getProduct(@PathVariable UUID id) {
        return ProductResponse.from(service.getProduct(business(), id));
    }

    @PutMapping("/products/{id}")
    public ProductResponse updateProduct(@PathVariable UUID id,
                                         @Valid @RequestBody UpdateProductRequest req) {
        return ProductResponse.from(service.updateProduct(business(), id, req));
    }

    // --- movements ---

    @GetMapping("/products/{id}/movements")
    public List<MovementResponse> listMovements(@PathVariable UUID id) {
        return service.listMovements(business(), id).stream().map(MovementResponse::from).toList();
    }

    @PostMapping("/products/{id}/movements")
    public ResponseEntity<MovementResponse> recordMovement(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody RecordMovementRequest req) {
        InventoryMovement movement = service.recordMovement(business(), principal.getUserId(), id, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(MovementResponse.from(movement));
    }
}
