package com.kiranaai.subscription;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SubscriptionLifecycleTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    @Autowired
    PlanRepository planRepository;

    private static final String BIZ = "X-Business-Id";

    @BeforeEach
    void seedPlans() {
        if (planRepository.findByCode("FREE").isEmpty()) {
            plan("FREE", "Free", "0");
            plan("BASIC", "Basic", "499");
            plan("PRO", "Pro", "1499");
        }
    }

    private void plan(String code, String name, String price) {
        Plan p = new Plan();
        p.setCode(code);
        p.setName(name);
        p.setPriceAmount(new BigDecimal(price));
        p.setCurrency("NPR");
        p.setBillingInterval("MONTHLY");
        p.setActive(true);
        planRepository.save(p);
    }

    @Test
    void newBusinessStartsOnFreeTrialAndCanUpgrade() throws Exception {
        String token = registerAndLogin("sub@example.com");
        String biz = createBusiness(token); // triggers a trial on FREE

        JsonNode plans = om.readTree(getBody(token, biz, "/api/v1/plans"));
        assertThat(plans.size()).isEqualTo(3);

        JsonNode current = om.readTree(getBody(token, biz, "/api/v1/subscription"));
        assertThat(current.get("status").asText()).isEqualTo("TRIALING");
        assertThat(current.get("plan").get("code").asText()).isEqualTo("FREE");

        // Upgrade to PRO (a paid plan) through checkout → verify.
        MvcResult checkout = mvc.perform(post("/api/v1/subscription/checkout")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"PRO\"}"))
                .andExpect(status().isOk()).andReturn();
        String paymentId = om.readTree(checkout.getResponse().getContentAsString()).get("paymentId").asText();
        mvc.perform(post("/api/v1/subscription/verify")
                        .header("Authorization", "Bearer " + token).header(BIZ, biz)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"paymentId\":\"" + paymentId + "\"}"))
                .andExpect(status().isOk());

        JsonNode after = om.readTree(getBody(token, biz, "/api/v1/subscription"));
        assertThat(after.get("status").asText()).isEqualTo("ACTIVE");
        assertThat(after.get("plan").get("code").asText()).isEqualTo("PRO");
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
