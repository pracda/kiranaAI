package com.kiranaai.billing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kiranaai.subscription.Plan;
import com.kiranaai.subscription.PlanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
// Isolated DB: this test lowers the FREE product limit, which must not leak into
// the shared test database used by product-creating tests in other classes.
@TestPropertySource(properties =
        "spring.datasource.url=jdbc:h2:mem:billing;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE")
class BillingFlowTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper om;
    @Autowired
    PlanRepository planRepository;

    private static final String BIZ = "X-Business-Id";

    @BeforeEach
    void seedPlans() {
        upsert("FREE", "Free", "0", 2);      // small product limit so gating is testable
        upsert("BASIC", "Basic", "499", 500);
        upsert("PRO", "Pro", "1499", -1);    // unlimited
    }

    private void upsert(String code, String name, String price, int productLimit) {
        Plan p = planRepository.findByCode(code).orElseGet(Plan::new);
        p.setCode(code);
        p.setName(name);
        p.setPriceAmount(new BigDecimal(price));
        p.setCurrency("NPR");
        p.setBillingInterval("MONTHLY");
        p.setActive(true);
        p.setProductLimit(productLimit);
        planRepository.save(p);
    }

    @Test
    void paidUpgradeRequiresCheckoutThenVerifyActivatesPlan() throws Exception {
        String token = registerAndLogin("billing1@example.com");
        String biz = createBusiness(token);

        // Direct switch to a paid plan is rejected — payment is required.
        mvc.perform(post("/api/v1/subscription").header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"PRO\"}"))
                .andExpect(status().isBadRequest());

        // Start checkout: a pending payment with a hosted-pay URL.
        MvcResult checkout = mvc.perform(post("/api/v1/subscription/checkout")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"PRO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.paymentUrl").isNotEmpty())
                .andReturn();
        String paymentId = om.readTree(checkout.getResponse().getContentAsString()).get("paymentId").asText();

        // Verify: payment completes (sandbox) and the subscription activates on PRO.
        mvc.perform(post("/api/v1/subscription/verify")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"paymentId\":\"" + paymentId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.subscription.status").value("ACTIVE"))
                .andExpect(jsonPath("$.subscription.plan.code").value("PRO"));

        // Verifying again is idempotent — it does not error or double-apply.
        mvc.perform(post("/api/v1/subscription/verify")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"paymentId\":\"" + paymentId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        JsonNode current = om.readTree(getBody(token, biz, "/api/v1/subscription"));
        assertThat(current.get("plan").get("code").asText()).isEqualTo("PRO");
    }

    @Test
    void productCreationIsBlockedAtPlanLimitAndFreedByUpgrade() throws Exception {
        String token = registerAndLogin("billing2@example.com");
        String biz = createBusiness(token); // FREE trial, product limit 2

        createProduct(token, biz, "Rice").andExpect(status().isCreated());
        createProduct(token, biz, "Dal").andExpect(status().isCreated());
        // Third product exceeds the FREE limit.
        createProduct(token, biz, "Oil")
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PLAN_LIMIT"));

        // Upgrade to PRO (unlimited) via checkout → verify, then it is allowed.
        MvcResult checkout = mvc.perform(post("/api/v1/subscription/checkout")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"PRO\"}"))
                .andExpect(status().isOk()).andReturn();
        String paymentId = om.readTree(checkout.getResponse().getContentAsString()).get("paymentId").asText();
        mvc.perform(post("/api/v1/subscription/verify")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"paymentId\":\"" + paymentId + "\"}"))
                .andExpect(status().isOk());

        createProduct(token, biz, "Oil").andExpect(status().isCreated());
    }

    private org.springframework.test.web.servlet.ResultActions createProduct(String token, String biz, String name)
            throws Exception {
        String body = """
                {"name":"%s","unit":"kg","sellingPrice":100,"purchasePrice":80,"openingStock":0,"reorderLevel":1}
                """.formatted(name);
        return mvc.perform(post("/api/v1/products").header("Authorization", "Bearer " + token).header(BIZ, biz)
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String getBody(String token, String biz, String path) throws Exception {
        return mvc.perform(get(path).header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    }

    private String registerAndLogin(String email) throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"password123\",\"fullName\":\"Owner\"}".formatted(email)))
                .andExpect(status().isCreated());
        MvcResult login = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"password123\"}".formatted(email)))
                .andExpect(status().isOk()).andReturn();
        return om.readTree(login.getResponse().getContentAsString()).get("accessToken").asText();
    }

    private String createBusiness(String token) throws Exception {
        MvcResult res = mvc.perform(post("/api/v1/businesses").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Store\"}"))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }
}
