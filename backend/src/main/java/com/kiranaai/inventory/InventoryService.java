package com.kiranaai.inventory;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.inventory.dto.InventoryDtos.CreateCategoryRequest;
import com.kiranaai.inventory.dto.InventoryDtos.CreateProductRequest;
import com.kiranaai.inventory.dto.InventoryDtos.RecordMovementRequest;
import com.kiranaai.inventory.dto.InventoryDtos.UpdateProductRequest;
import com.kiranaai.subscription.EntitlementService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final InventoryMovementRepository movementRepository;
    private final EntitlementService entitlements;

    public InventoryService(ProductRepository productRepository,
                            ProductCategoryRepository categoryRepository,
                            InventoryMovementRepository movementRepository,
                            EntitlementService entitlements) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.movementRepository = movementRepository;
        this.entitlements = entitlements;
    }

    // --- categories ---

    @Transactional(readOnly = true)
    public List<ProductCategory> listCategories(UUID businessId) {
        return categoryRepository.findByBusinessIdOrderByNameAsc(businessId);
    }

    @Transactional
    public ProductCategory createCategory(UUID businessId, CreateCategoryRequest req) {
        return categoryRepository.save(new ProductCategory(businessId, req.name().trim()));
    }

    // --- products ---

    @Transactional(readOnly = true)
    public List<Product> listProducts(UUID businessId) {
        return productRepository.findByBusinessIdOrderByNameAsc(businessId);
    }

    @Transactional(readOnly = true)
    public Product getProduct(UUID businessId, UUID productId) {
        return productRepository.findByIdAndBusinessId(productId, businessId)
                .orElseThrow(() -> ApiException.notFound("Product not found."));
    }

    @Transactional
    public Product createProduct(UUID businessId, UUID userId, CreateProductRequest req) {
        entitlements.requireCanAddProduct(businessId, productRepository.countByBusinessId(businessId));
        if (StringUtils.hasText(req.sku())
                && productRepository.existsByBusinessIdAndSkuIgnoreCase(businessId, req.sku().trim())) {
            throw ApiException.conflict("A product with this SKU already exists.");
        }
        if (req.categoryId() != null) {
            requireCategory(businessId, req.categoryId());
        }

        Product product = new Product();
        product.setBusinessId(businessId);
        product.setName(req.name().trim());
        product.setUnit(req.unit().trim());
        product.setSku(StringUtils.hasText(req.sku()) ? req.sku().trim() : null);
        product.setCategoryId(req.categoryId());
        product.setSellingPrice(req.sellingPrice());
        product.setPurchasePrice(req.purchasePrice());
        product.setReorderLevel(req.reorderLevel());
        product.setStock(req.openingStock());
        product = productRepository.save(product);

        if (req.openingStock().signum() > 0) {
            writeMovement(businessId, userId, product.getId(), MovementType.RECEIVED,
                    req.openingStock(), req.openingStock(), "Opening stock");
        }
        return product;
    }

    @Transactional
    public Product updateProduct(UUID businessId, UUID productId, UpdateProductRequest req) {
        Product product = getProduct(businessId, productId);
        if (req.categoryId() != null) {
            requireCategory(businessId, req.categoryId());
        }
        product.setName(req.name().trim());
        product.setUnit(req.unit().trim());
        product.setSku(StringUtils.hasText(req.sku()) ? req.sku().trim() : null);
        product.setCategoryId(req.categoryId());
        product.setSellingPrice(req.sellingPrice());
        product.setPurchasePrice(req.purchasePrice());
        product.setReorderLevel(req.reorderLevel());
        product.setActive(req.active());
        return product;
    }

    // --- movements ---

    @Transactional(readOnly = true)
    public List<InventoryMovement> listMovements(UUID businessId, UUID productId) {
        getProduct(businessId, productId); // ensures tenant ownership
        return movementRepository.findByBusinessIdAndProductIdOrderByCreatedAtDesc(businessId, productId);
    }

    /**
     * Applies a stock movement atomically: adjusts the product's on-hand stock and
     * appends an immutable movement record. Stock may not go negative.
     */
    @Transactional
    public InventoryMovement recordMovement(UUID businessId, UUID userId, UUID productId,
                                            RecordMovementRequest req) {
        Product product = getProduct(businessId, productId);
        BigDecimal delta = req.type().apply(req.quantity());
        BigDecimal newStock = product.getStock().add(delta);
        if (newStock.signum() < 0) {
            throw ApiException.badRequest("Insufficient stock for this movement.");
        }
        product.setStock(newStock);
        return writeMovement(businessId, userId, productId, req.type(), delta, newStock,
                req.reason());
    }

    private InventoryMovement writeMovement(UUID businessId, UUID userId, UUID productId,
                                            MovementType type, BigDecimal delta,
                                            BigDecimal resultingStock, String reason) {
        InventoryMovement movement = new InventoryMovement();
        movement.setBusinessId(businessId);
        movement.setProductId(productId);
        movement.setType(type);
        movement.setQuantityDelta(delta);
        movement.setResultingStock(resultingStock);
        movement.setReason(StringUtils.hasText(reason) ? reason.trim() : null);
        movement.setCreatedBy(userId);
        return movementRepository.save(movement);
    }

    private void requireCategory(UUID businessId, UUID categoryId) {
        categoryRepository.findByIdAndBusinessId(categoryId, businessId)
                .orElseThrow(() -> ApiException.badRequest("Category not found for this business."));
    }
}
