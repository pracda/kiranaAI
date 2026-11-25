package com.kiranaai.sale;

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
 * The atomic sale: backend-computed totals, stock decremented via movements,
 * credit booked to the customer ledger, idempotent retries, and full rollback
 * when stock is insufficient.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SaleTransactionTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BIZ = "X-Business-Id";

    @Test
    void cashSaleDecrementsStockAndIsFullyPaid() throws Exception {
        String token = registerAndLogin("sale-cash@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, "Rice", 10);

        JsonNode sale = post201(token, biz, "/api/v1/sales", """
                {"items":[{"productId":"%s","quantity":3}],"paymentMethod":"CASH","idempotencyKey":"cash-key-0001"}
                """.formatted(productId));
        assertThat(money(sale, "total")).isEqualByComparingTo("300");
        assertThat(money(sale, "amountPaid")).isEqualByComparingTo("300");
        assertThat(money(sale, "creditAmount")).isEqualByComparingTo("0");

        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("7");
    }

    @Test
    void creditSaleBooksCustomerCredit() throws Exception {
        String token = registerAndLogin("sale-credit@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, "Oil", 10);
        String customerId = post201(token, biz, "/api/v1/customers",
                "{\"name\":\"Ram Sharma\"}").get("id").asText();

        JsonNode sale = post201(token, biz, "/api/v1/sales", """
                {"customerId":"%s","items":[{"productId":"%s","quantity":2}],"paymentMethod":"CREDIT","idempotencyKey":"credit-key-0001"}
                """.formatted(customerId, productId));
        assertThat(money(sale, "total")).isEqualByComparingTo("200");
        assertThat(money(sale, "creditAmount")).isEqualByComparingTo("200");
        assertThat(money(sale, "amountPaid")).isEqualByComparingTo("0");

        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("8");

        MvcResult customer = mvc.perform(get("/api/v1/customers/{id}", customerId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(new BigDecimal(om.readTree(customer.getResponse().getContentAsString())
                .get("outstandingBalance").asText())).isEqualByComparingTo("200");
    }

    @Test
    void retryWithSameIdempotencyKeyDoesNotDuplicate() throws Exception {
        String token = registerAndLogin("sale-idem@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, "Sugar", 10);

        String body = """
                {"items":[{"productId":"%s","quantity":3}],"paymentMethod":"CASH","idempotencyKey":"idem-key-0001"}
                """.formatted(productId);
        String firstId = post201(token, biz, "/api/v1/sales", body).get("id").asText();
        String secondId = post201(token, biz, "/api/v1/sales", body).get("id").asText();

        assertThat(secondId).isEqualTo(firstId);
        // Stock decremented exactly once despite two requests.
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("7");

        MvcResult list = mvc.perform(get("/api/v1/sales")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(om.readTree(list.getResponse().getContentAsString())).hasSize(1);
    }

    @Test
    void insufficientStockRollsBackTheWholeSale() throws Exception {
        String token = registerAndLogin("sale-oversell@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, "Milk", 5);

        mvc.perform(post("/api/v1/sales").header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"items":[{"productId":"%s","quantity":10}],"paymentMethod":"CASH","idempotencyKey":"oversell-key-0001"}
                                """.formatted(productId)))
                .andExpect(status().isBadRequest());

        // Nothing persisted: stock unchanged and no sale recorded.
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("5");
        MvcResult list = mvc.perform(get("/api/v1/sales")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(om.readTree(list.getResponse().getContentAsString())).isEmpty();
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

    private String createProduct(String token, String biz, String name, int opening) throws Exception {
        return post201(token, biz, "/api/v1/products", """
                {"name":"%s","unit":"unit","sellingPrice":100,"purchasePrice":80,"openingStock":%d,"reorderLevel":5}
                """.formatted(name, opening)).get("id").asText();
    }

    private JsonNode post201(String token, String biz, String path, String json) throws Exception {
        MvcResult res = mvc.perform(post(path).header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString());
    }
}
