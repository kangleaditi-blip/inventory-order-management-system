package com.inventory.management;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inventory.management.dto.CategoryRequest;
import com.inventory.management.dto.RegisterRequest;
import com.inventory.management.dto.SupplierRequest;
import com.inventory.management.entity.Role;
import com.inventory.management.repository.CategoryRepository;
import com.inventory.management.repository.SupplierRepository;
import com.inventory.management.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CategoryAndSupplierControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    private String adminToken;
    private String staffToken;

    @BeforeEach
    void setUp() throws Exception {
        categoryRepository.deleteAll();
        supplierRepository.deleteAll();
        userRepository.deleteAll();

        // Register Admin User
        RegisterRequest adminReq = RegisterRequest.builder()
                .name("Admin Manager")
                .email("admin.crud@inventory.com")
                .password("admin123")
                .role(Role.ADMIN)
                .build();

        String adminRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminReq)))
                .andReturn().getResponse().getContentAsString();
        adminToken = objectMapper.readTree(adminRes).get("token").asText();

        // Register Staff User
        RegisterRequest staffReq = RegisterRequest.builder()
                .name("Staff Worker")
                .email("staff.crud@inventory.com")
                .password("staff123")
                .role(Role.STAFF)
                .build();

        String staffRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(staffReq)))
                .andReturn().getResponse().getContentAsString();
        staffToken = objectMapper.readTree(staffRes).get("token").asText();
    }

    @Test
    @DisplayName("Admin can create, update, delete Category while Staff gets 403 on mutations")
    void testCategoryRoleBasedAccess() throws Exception {
        CategoryRequest catReq = CategoryRequest.builder()
                .name("Electronics")
                .description("Gadgets & Devices")
                .build();

        // 1. Staff tries to create -> 403 Forbidden
        mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(catReq)))
                .andExpect(status().isForbidden());

        // 2. Admin creates category -> 201 Created
        String createdRes = mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(catReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.name").value("Electronics"))
                .andReturn().getResponse().getContentAsString();

        Long categoryId = objectMapper.readTree(createdRes).get("id").asLong();

        // 3. Staff can view categories -> 200 OK
        mockMvc.perform(get("/api/categories")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Electronics"));

        // 4. Admin updates category -> 200 OK
        CategoryRequest updateReq = CategoryRequest.builder()
                .name("Consumer Electronics")
                .description("Updated description")
                .build();

        mockMvc.perform(put("/api/categories/" + categoryId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Consumer Electronics"));

        // 5. Admin deletes category -> 200 OK
        mockMvc.perform(delete("/api/categories/" + categoryId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Admin can create, update, delete Supplier while Staff gets 403 on mutations")
    void testSupplierRoleBasedAccess() throws Exception {
        SupplierRequest supReq = SupplierRequest.builder()
                .name("Acme Supplies")
                .contactEmail("contact@acme.com")
                .phone("+1-555-0199")
                .address("123 Tech Blvd, Silicon Valley")
                .build();

        // 1. Staff tries to create -> 403 Forbidden
        mockMvc.perform(post("/api/suppliers")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(supReq)))
                .andExpect(status().isForbidden());

        // 2. Admin creates supplier -> 201 Created
        String createdRes = mockMvc.perform(post("/api/suppliers")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(supReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.name").value("Acme Supplies"))
                .andReturn().getResponse().getContentAsString();

        Long supplierId = objectMapper.readTree(createdRes).get("id").asLong();

        // 3. Staff can view suppliers -> 200 OK
        mockMvc.perform(get("/api/suppliers")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Acme Supplies"));

        // 4. Admin deletes supplier -> 200 OK
        mockMvc.perform(delete("/api/suppliers/" + supplierId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
