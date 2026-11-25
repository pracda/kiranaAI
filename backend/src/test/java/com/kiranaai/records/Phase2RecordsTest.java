package com.kiranaai.records;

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
 * Phase 2 behaviour: tenant isolation of records, atomic stock adjustment, and
 * the customer credit-ledger running balance.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Phase2RecordsTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BIZ = "X-Business-Id";

    @Test
    void productsAreIsolatedPerBusiness() throws Exception {
        String tokenA = registerAndLogin("recs-a@example.com");
        String bizA = createBusiness(tokenA, "A Store");
        String tokenB = registerAndLogin("recs-b@example.com");
        String bizB = createBusiness(tokenB, "B Store");

        String productId = createProduct(tokenA, bizA, "Rice", "25 kg", 10);

        // Owner A sees it; owner B's catalog is empty.
        mvc.perform(get("/api/v1/products").header("Authorization", "Bearer " + tokenA).header(BIZ, bizA))
                .andExpect(status().isOk());
        MvcResult bList = mvc.perform(get("/api/v1/products")
                        .header("Authorization", "Bearer " + tokenB).header(BIZ, bizB))
                .andExpect(status().isOk()).andReturn();
        assertThat(om.readTree(bList.getResponse().getContentAsString())).isEmpty();

        // B cannot fetch A's product under B's own tenant (404)...
        mvc.perform(get("/api/v1/products/{id}", productId)
                        .header("Authorization", "Bearer " + tokenB).header(BIZ, bizB))
                .andExpect(status().isNotFound());

        // ...and cannot borrow A's business id (not a member -> 403).
        mvc.perform(get("/api/v1/products/{id}", productId)
                        .header("Authorization", "Bearer " + tokenB).header(BIZ, bizA))
                .andExpect(status().isForbidden());
    }

    @Test
    void stockMovementAdjustsStockAtomically() throws Exception {
        String token = registerAndLogin("recs-stock@example.com");
        String biz = createBusiness(token, "Stock Store");
        String productId = createProduct(token, biz, "Oil", "1 L", 10);

        // Sell 3 -> stock 7.
        mvc.perform(post("/api/v1/products/{id}/movements", productId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"SOLD\",\"quantity\":3}"))
                .andExpect(status().isCreated());

        MvcResult product = mvc.perform(get("/api/v1/products/{id}", productId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        BigDecimal stock = new BigDecimal(om.readTree(product.getResponse().getContentAsString()).get("stock").asText());
        assertThat(stock).isEqualByComparingTo("7");

        // Overselling is rejected and leaves stock unchanged.
        mvc.perform(post("/api/v1/products/{id}/movements", productId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"SOLD\",\"quantity\":100}"))
                .andExpect(status().isBadRequest());

        MvcResult after = mvc.perform(get("/api/v1/products/{id}", productId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(new BigDecimal(om.readTree(after.getResponse().getContentAsString()).get("stock").asText()))
                .isEqualByComparingTo("7");
    }

    @Test
    void customerLedgerTracksRunningBalance() throws Exception {
        String token = registerAndLogin("recs-ledger@example.com");
        String biz = createBusiness(token, "Ledger Store");

        String customerId = post201(token, biz, "/api/v1/customers",
                "{\"name\":\"Ram Sharma\",\"phone\":\"9800000000\"}").get("id").asText();

        // Credit 750 -> owes 750.
        JsonNode credit = post201(token, biz, "/api/v1/customers/" + customerId + "/ledger",
                "{\"type\":\"CREDIT\",\"amount\":750}");
        assertThat(new BigDecimal(credit.get("balanceAfter").asText())).isEqualByComparingTo("750");

        // Repayment 250 -> owes 500.
        JsonNode repay = post201(token, biz, "/api/v1/customers/" + customerId + "/ledger",
                "{\"type\":\"REPAYMENT\",\"amount\":250}");
        assertThat(new BigDecimal(repay.get("balanceAfter").asText())).isEqualByComparingTo("500");

        MvcResult customer = mvc.perform(get("/api/v1/customers/{id}", customerId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(new BigDecimal(om.readTree(customer.getResponse().getContentAsString())
                .get("outstandingBalance").asText())).isEqualByComparingTo("500");
    }

    // --- helpers ---

    private String registerAndLogin(String email) throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"password123\",\"fullName\":\"Owner\"}".formatted(email)))
                .andExpect(status().isCreated());
        MvcResult login = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"password123\"}".formatted(email)))
                .andExpect(status().isOk()).andReturn();
        return om.readTree(login.getResponse().getContentAsString()).get("accessToken").asText();
    }

    private String createBusiness(String token, String name) throws Exception {
        MvcResult res = mvc.perform(post("/api/v1/businesses")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"%s\"}".formatted(name)))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }

    private String createProduct(String token, String biz, String name, String unit, int opening) throws Exception {
        String body = """
                {"name":"%s","unit":"%s","sellingPrice":100,"purchasePrice":80,"openingStock":%d,"reorderLevel":5}
                """.formatted(name, unit, opening);
        return post201(token, biz, "/api/v1/products", body).get("id").asText();
    }

    private JsonNode post201(String token, String biz, String path, String json) throws Exception {
        MvcResult res = mvc.perform(post(path)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString());
    }
}
