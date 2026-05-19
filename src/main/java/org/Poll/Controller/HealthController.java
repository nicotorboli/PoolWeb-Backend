package org.Poll.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/health")
public class HealthController {

    // Endpoint público sin autenticación para UptimeRobot y health checks
    @GetMapping
    public HealthResponse health() {
        return new HealthResponse("ok", Instant.now().toString());
    }

    public record HealthResponse(String status, String timestamp) { }
}
