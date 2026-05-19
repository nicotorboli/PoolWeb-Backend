package org.Poll;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class PollBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(PollBackendApplication.class, args);
    }
}
