package com.kiranaai.business;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Phase 1 exit criterion: a user cannot reach another business's records, whether
 * by direct id or by supplying a foreign X-Business-Id.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TenantIsolationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BUSINESS_HEADER = "X-Business-Id";

    @Test
    void userCannotAccessAnotherUsersBusiness() throws Exception {
        String tokenA = registerAndLogin("owner-a@example.com", "Owner A");
        String tokenB = registerAndLogin("owner-b@example.com", "Owner B");

        // User A creates a business.
        String businessId = createBusiness(tokenA, "A's Kirana Store");

        // A can read its own business directly and via the selected-business context.
        mvc.perform(get("/api/v1/businesses/{id}", businessId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("A's Kirana Store"))
                .andExpect(jsonPath("$.role").value("OWNER"))
                .andExpect(jsonPath("$.currency").value("NPR"));

        mvc.perform(get("/api/v1/businesses/current")
                        .header("Authorization", "Bearer " + tokenA)
                        .header(BUSINESS_HEADER, businessId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(businessId));

        // B must NOT see A's business by direct id -> 404 (existence not revealed).
        mvc.perform(get("/api/v1/businesses/{id}", businessId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // B supplying A's business id as the active tenant -> 403 at the context filter.
        mvc.perform(get("/api/v1/businesses/current")
                        .header("Authorization", "Bearer " + tokenB)
                        .header(BUSINESS_HEADER, businessId))
                .andExpect(status().isForbidden());

        // B's business switcher list does not include A's business.
        mvc.perform(get("/api/v1/businesses")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void protectedEndpointsRequireAuthentication() throws Exception {
        mvc.perform(get("/api/v1/businesses"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidBusinessHeaderIsRejected() throws Exception {
        String token = registerAndLogin("owner-c@example.com", "Owner C");
        mvc.perform(get("/api/v1/businesses/current")
                        .header("Authorization", "Bearer " + token)
                        .header(BUSINESS_HEADER, "not-a-uuid"))
                .andExpect(status().isBadRequest());
    }

    // --- helpers -----------------------------------------------------------

    private String registerAndLogin(String email, String fullName) throws Exception {
        String registerBody = """
                {"email":"%s","password":"password123","fullName":"%s","phone":"9800000000"}
                """.formatted(email, fullName);
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody))
                .andExpect(status().isCreated());

        String loginBody = """
                {"email":"%s","password":"password123"}
                """.formatted(email);
        MvcResult result = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(loginBody))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = om.readTree(result.getResponse().getContentAsString());
        return json.get("accessToken").asText();
    }

    private String createBusiness(String token, String name) throws Exception {
        String body = """
                {"name":"%s","category":"grocery"}
                """.formatted(name);
        MvcResult result = mvc.perform(post("/api/v1/businesses")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = om.readTree(result.getResponse().getContentAsString());
        return json.get("id").asText();
    }
}
