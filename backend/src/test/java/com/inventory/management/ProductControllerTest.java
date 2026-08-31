package com.inventory.management;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inventory.management.dto.ProductRequest;
import com.inventory.management.entity.Category;
import com.inventory.management.entity.Product;
import com.inventory.management.entity.Role;
import com.inventory.management.entity.Supplier;
import com.inventory.management.entity.User;
import com.inventory.management.repository.CategoryRepository;
import com.inventory.management.repository.ProductRepository;
import com.inventory.management.repository.SupplierRepository;
import com.inventory.management.repository.UserRepository;
import com.inventory.management.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private String adminToken;
    private String staffToken;

    private Category testCategory;
    private Supplier testSupplier;

    @BeforeEach
    void setUp() {
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        supplierRepository.deleteAll();
        userRepository.deleteAll();

        // Create Admin user
        User admin = User.builder()
                .name("Admin User")
                .email("admin_prod@example.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .build();
        userRepository.save(admin);
        adminToken = "Bearer " + jwtUtil.generateToken("admin_prod@example.com", "ADMIN");

        // Create Staff user
        User staff = User.builder()
                .name("Staff User")
                .email("staff_prod@example.com")
                .password(passwordEncoder.encode("staff123"))
                .role(Role.STAFF)
                .build();
        userRepository.save(staff);
        staffToken = "Bearer " + jwtUtil.generateToken("staff_prod@example.com", "STAFF");

        // Create test category and supplier
        testCategory = Category.builder()
                .name("Electronics")
                .description("Gadgets and tech")
                .build();
        categoryRepository.save(testCategory);

        testSupplier = Supplier.builder()
                .name("Tech Supplies Inc")
                .contactEmail("tech@supplies.com")
                .phone("1234567890")
                .build();
        supplierRepository.save(testSupplier);
    }

    @Test
    void adminCanCreateProduct() throws Exception {
        ProductRequest request = ProductRequest.builder()
                .name("Wireless Mouse")
                .sku("MOUSE-001")
                .categoryId(testCategory.getId())
                .supplierId(testSupplier.getId())
                .price(new BigDecimal("29.99"))
                .costPrice(new BigDecimal("15.00"))
                .stockQuantity(50)
                .reorderLevel(10)
                .build();

        mockMvc.perform(post("/api/products")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name", is("Wireless Mouse")))
                .andExpect(jsonPath("$.sku", is("MOUSE-001")))
                .andExpect(jsonPath("$.categoryName", is("Electronics")))
                .andExpect(jsonPath("$.supplierName", is("Tech Supplies Inc")));
    }

    @Test
    void staffCannotCreateProduct() throws Exception {
        ProductRequest request = ProductRequest.builder()
                .name("Wireless Mouse")
                .sku("MOUSE-002")
                .price(new BigDecimal("29.99"))
                .costPrice(new BigDecimal("15.00"))
                .stockQuantity(50)
                .reorderLevel(10)
                .build();

        mockMvc.perform(post("/api/products")
                        .header("Authorization", staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    void staffCanViewProductsAndFilterLowStock() throws Exception {
        // Normal stock product
        Product p1 = Product.builder()
                .name("Keyboard")
                .sku("KB-001")
                .category(testCategory)
                .supplier(testSupplier)
                .price(new BigDecimal("49.99"))
                .costPrice(new BigDecimal("25.00"))
                .stockQuantity(100)
                .reorderLevel(10)
                .build();
        productRepository.save(p1);

        // Low stock product (quantity 3 < reorder 10)
        Product p2 = Product.builder()
                .name("Gaming Monitor")
                .sku("MONITOR-001")
                .category(testCategory)
                .supplier(testSupplier)
                .price(new BigDecimal("299.99"))
                .costPrice(new BigDecimal("180.00"))
                .stockQuantity(3)
                .reorderLevel(10)
                .build();
        productRepository.save(p2);

        // Fetch all products
        mockMvc.perform(get("/api/products")
                        .header("Authorization", staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        // Filter low stock products
        mockMvc.perform(get("/api/products")
                        .param("lowStock", "true")
                        .header("Authorization", staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Gaming Monitor")));
    }
}
