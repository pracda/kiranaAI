package com.kiranaai.report;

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

/** Reports are computed by the backend from stored records. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ReportSummaryTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BIZ = "X-Business-Id";

    @Test
    void summaryComputesSalesExpensesAndGrossProfit() throws Exception {
        String token = registerAndLogin("report@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz); // sell 100, cost 80, stock 10

        // One cash sale of 2 -> revenue 200, COGS 160.
        post201(token, biz, "/api/v1/sales", """
                {"items":[{"productId":"%s","quantity":2}],"paymentMethod":"CASH","idempotencyKey":"rep-sale-0001"}
                """.formatted(productId));
        // One expense of 50.
        post201(token, biz, "/api/v1/expenses", "{\"title\":\"Transport\",\"amount\":50}");

        MvcResult res = mvc.perform(get("/api/v1/reports/summary")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        JsonNode body = om.readTree(res.getResponse().getContentAsString());

        assertThat(new BigDecimal(body.get("sales").asText())).isEqualByComparingTo("200");
        assertThat(body.get("salesCount").asInt()).isEqualTo(1);
        assertThat(new BigDecimal(body.get("expenses").asText())).isEqualByComparingTo("50");
        assertThat(new BigDecimal(body.get("grossProfit").asText())).isEqualByComparingTo("40"); // 200 - 160
        assertThat(body.get("grossProfitEstimated").asBoolean()).isTrue();
        assertThat(body.get("salesTrend").size()).isEqualTo(7);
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

    private String createProduct(String token, String biz) throws Exception {
        return post201(token, biz, "/api/v1/products", """
                {"name":"Rice","unit":"kg","sellingPrice":100,"purchasePrice":80,"openingStock":10,"reorderLevel":5}
                """).get("id").asText();
    }

    private JsonNode post201(String token, String biz, String path, String json) throws Exception {
        MvcResult res = mvc.perform(post(path).header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString());
    }
}
