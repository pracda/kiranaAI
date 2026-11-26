package com.kiranaai.aiaction;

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
 * The human-in-the-loop write flow: a proposal changes nothing, confirmation
 * executes exactly once (idempotently) and is audited, and a cancelled or
 * already-resolved proposal cannot execute.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiActionTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private static final String BIZ = "X-Business-Id";

    @Test
    void proposeChangesNothingUntilConfirmed() throws Exception {
        String token = registerAndLogin("ai-propose@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10); // sellingPrice 100

        JsonNode proposal = post201(token, biz, "/api/v1/ai-actions/sales/propose", """
                {"items":[{"productName":"Rice","quantity":5}],"paymentMethod":"CASH"}
                """);
        assertThat(proposal.get("status").asText()).isEqualTo("PROPOSED");
        assertThat(new BigDecimal(proposal.get("preview").get("total").asText())).isEqualByComparingTo("500");
        // Nothing executed yet.
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("10");

        String actionId = proposal.get("id").asText();
        JsonNode sale = post201(token, biz, "/api/v1/ai-actions/" + actionId + "/confirm", "");
        assertThat(new BigDecimal(sale.get("total").asText())).isEqualByComparingTo("500");
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("5");

        // Audit trail records the confirmed action.
        MvcResult audit = mvc.perform(get("/api/v1/audit-logs")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(audit.getResponse().getContentAsString()).contains("AI_SALE_RECORDED");
    }

    @Test
    void confirmingTwiceDoesNotDuplicate() throws Exception {
        String token = registerAndLogin("ai-idem@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10);

        String actionId = post201(token, biz, "/api/v1/ai-actions/sales/propose", """
                {"items":[{"productName":"Rice","quantity":4}],"paymentMethod":"CASH"}
                """).get("id").asText();

        String first = post201(token, biz, "/api/v1/ai-actions/" + actionId + "/confirm", "").get("id").asText();
        String second = post201(token, biz, "/api/v1/ai-actions/" + actionId + "/confirm", "").get("id").asText();
        assertThat(second).isEqualTo(first);
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("6"); // -4 once
    }

    @Test
    void cancelledProposalCannotExecute() throws Exception {
        String token = registerAndLogin("ai-cancel@example.com");
        String biz = createBusiness(token);
        String productId = createProduct(token, biz, 10);

        String actionId = post201(token, biz, "/api/v1/ai-actions/sales/propose", """
                {"items":[{"productName":"Rice","quantity":5}],"paymentMethod":"CASH"}
                """).get("id").asText();

        mvc.perform(post("/api/v1/ai-actions/" + actionId + "/cancel")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/ai-actions/" + actionId + "/confirm")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isConflict());
        assertThat(stockOf(token, biz, productId)).isEqualByComparingTo("10"); // unchanged
    }

    @Test
    void creditProposalResolvesCustomerByNameAndBooksCredit() throws Exception {
        String token = registerAndLogin("ai-credit@example.com");
        String biz = createBusiness(token);
        createProduct(token, biz, 10);
        String customerId = post201(token, biz, "/api/v1/customers", "{\"name\":\"Ram Sharma\"}").get("id").asText();

        JsonNode proposal = post201(token, biz, "/api/v1/ai-actions/sales/propose", """
                {"customerName":"Ram","items":[{"productName":"Rice","quantity":2}],"paymentMethod":"CREDIT"}
                """);
        assertThat(new BigDecimal(proposal.get("preview").get("creditAmount").asText())).isEqualByComparingTo("200");

        post201(token, biz, "/api/v1/ai-actions/" + proposal.get("id").asText() + "/confirm", "");

        MvcResult customer = mvc.perform(get("/api/v1/customers/{id}", customerId)
                        .header("Authorization", "Bearer " + token).header(BIZ, biz))
                .andExpect(status().isOk()).andReturn();
        assertThat(new BigDecimal(om.readTree(customer.getResponse().getContentAsString())
                .get("outstandingBalance").asText())).isEqualByComparingTo("200");
    }

    // --- helpers ---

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

    private String createProduct(String token, String biz, int opening) throws Exception {
        return post201(token, biz, "/api/v1/products", """
                {"name":"Rice","unit":"kg","sellingPrice":100,"purchasePrice":80,"openingStock":%d,"reorderLevel":5}
                """.formatted(opening)).get("id").asText();
    }

    private JsonNode post201(String token, String biz, String path, String json) throws Exception {
        var req = post(path).header("Authorization", "Bearer " + token).header(BIZ, biz);
        if (!json.isEmpty()) {
            req = req.contentType(MediaType.APPLICATION_JSON).content(json);
        }
        MvcResult res = mvc.perform(req).andExpect(status().isCreated()).andReturn();
        return om.readTree(res.getResponse().getContentAsString());
    }
}
