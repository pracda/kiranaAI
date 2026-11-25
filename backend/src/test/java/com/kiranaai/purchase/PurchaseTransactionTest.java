package com.kiranaai.purchase;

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

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Purchases increase stock and book the unpaid portion to the supplier's payable
 * ledger, atomically and idempotently; supplier payments reduce the balance.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PurchaseTransactionTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BIZ = "X-Business-Id";

    @Test
    void creditPurchaseIncreasesStockAndSupplierBalance() throws Exception {
        String token = registerAndLogin("pur-credit@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10); // purchasePrice 80
        String supplierId = post201(token, biz, "/api/v1/suppliers", "{\"name\":\"Everest\"}").get("id").asText();

        JsonNode purchase = post201(token, biz, "/api/v1/purchases", """
                {"supplierId":"%s","items":[{"productId":"%s","quantity":5}],"amountPaid":0,"idempotencyKey":"pur-key-0001"}
                """.formatted(supplierId, productId));
        assertThat(money(purchase, "total")).isEqualByComparingTo("400");
        assertThat(money(purchase, "dueAmount")).isEqualByComparingTo("400");
        assertThat(purchase.get("status").asText()).isEqualTo("DUE");

        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("15");
        assertThat(supplierBalance(token, biz, supplierId)).isEqualByComparingTo("400");
    }

    @Test
    void cashPurchaseNeedsNoSupplierAndIsPaid() throws Exception {
        String token = registerAndLogin("pur-cash@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10);

        JsonNode purchase = post201(token, biz, "/api/v1/purchases", """
                {"items":[{"productId":"%s","quantity":5}],"amountPaid":400,"idempotencyKey":"pur-cash-0001"}
                """.formatted(productId));
        assertThat(purchase.get("status").asText()).isEqualTo("PAID");
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("15");
    }

    @Test
    void purchaseRetryWithSameKeyDoesNotDuplicate() throws Exception {
        String token = registerAndLogin("pur-idem@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10);
        String supplierId = post201(token, biz, "/api/v1/suppliers", "{\"name\":\"KTM\"}").get("id").asText();

        String body = """
                {"supplierId":"%s","items":[{"productId":"%s","quantity":5}],"idempotencyKey":"pur-idem-0001"}
                """.formatted(supplierId, productId);
        String firstId = post201(token, biz, "/api/v1/purchases", body).get("id").asText();
        String secondId = post201(token, biz, "/api/v1/purchases", body).get("id").asText();

        assertThat(secondId).isEqualTo(firstId);
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("15"); // +5 once, not +10
        assertThat(supplierBalance(token, biz, supplierId)).isEqualByComparingTo("400");
    }

    @Test
    void supplierPaymentReducesBalance() throws Exception {
        String token = registerAndLogin("pur-pay@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10);
        String supplierId = post201(token, biz, "/api/v1/suppliers", "{\"name\":\"Himalayan\"}").get("id").asText();

        post201(token, biz, "/api/v1/purchases", """
                {"supplierId":"%s","items":[{"productId":"%s","quantity":5}],"idempotencyKey":"pur-pay-0001"}
                """.formatted(supplierId, productId));
        assertThat(supplierBalance(token, biz, supplierId)).isEqualByComparingTo("400");

        post201(token, biz, "/api/v1/suppliers/" + supplierId + "/payments", "{\"amount\":150}");
        assertThat(supplierBalance(token, biz, supplierId)).isEqualByComparingTo("250");
    }

    // --- helpers ---

    private BigDecimal money(JsonNode node, String field) {
        return new BigDecimal(node.get(field).asText());
    }

    private BigDecimal stockOf(String token, String biz, String productId) throws Exception {
        MvcResult res = mvc.perform(get("/api/v1/products/{id}", productId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        return new BigDecimal(om.readTree(res.getResponse().getContentAsString()).get("stock").asText());
    }

    private BigDecimal supplierBalance(String token, String biz, String supplierId) throws Exception {
        MvcResult res = mvc.perform(get("/api/v1/suppliers/{id}", supplierId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        return new BigDecimal(om.readTree(res.getResponse().getContentAsString()).get("balance").asText());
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

    private String createProduct(String token, String biz, int opening) throws Exception {
        return post201(token, biz, "/api/v1/products", """
                {"name":"Rice","unit":"unit","sellingPrice":100,"purchasePrice":80,"openingStock":%d,"reorderLevel":5}
                """.formatted(opening)).get("id").asText();
    }

    private JsonNode post201(String token, String biz, String path, String json) throws Exception {
        MvcResult res = mvc.perform(post(path).header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString());
    }
}
