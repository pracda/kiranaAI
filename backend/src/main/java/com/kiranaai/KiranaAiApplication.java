package com.kiranaai;

import com.kiranaai.config.JwtProperties;
import com.kiranaai.config.KiranaDefaults;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

// JWT is our authentication mechanism; exclude the default in-memory user.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableConfigurationProperties({JwtProperties.class, KiranaDefaults.class})
public class KiranaAiApplication {

    public static void main(String[] args) {
        SpringApplication.run(KiranaAiApplication.class, args);
    }
}
