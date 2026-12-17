package com.jalanbukti.shared.mail;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final RestClient restClient;
    private final boolean enabled;
    private final boolean logBodies;
    private final String apiKey;
    private final String senderEmail;
    private final String senderName;

    public EmailService(
            @Value("${app.mail.enabled:true}") boolean enabled,
            @Value("${app.mail.log-bodies:false}") boolean logBodies,
            @Value("${app.mail.brevo-api-key:}") String apiKey,
            @Value("${app.mail.sender-email:}") String senderEmail,
            @Value("${app.mail.sender-name:Pantau Publik}") String senderName) {
        this.restClient = RestClient.builder().baseUrl("https://api.brevo.com/v3").build();
        this.enabled = enabled;
        this.logBodies = logBodies;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.senderEmail = senderEmail == null ? "" : senderEmail.trim();
        this.senderName = (senderName == null || senderName.isBlank()) ? "Pantau Publik" : senderName.trim();
    }

    @Async
    public void send(String to, String subject, String textBody, String htmlBody) {
        if (logBodies) {
            log.info("[EMAIL] kepada={} | subjek={}\n{}", to, subject, textBody);
        }
        if (!enabled) {
            return;
        }
        if (apiKey.isEmpty() || senderEmail.isEmpty()) {
            log.warn("Email tidak dikirim ke {}: BREVO_API_KEY / BREVO_SENDER_EMAIL belum dikonfigurasi.", to);
            return;
        }

        try {
            sendViaBrevo(to, subject, textBody, htmlBody);
        } catch (Exception e) {
            log.warn("Gagal mengirim email ke {}: {}", to, e.getMessage());
        }
    }

    public void sendNow(String to, String subject, String textBody, String htmlBody) {
        if (logBodies) {
            log.info("[EMAIL-SYNC] kepada={} | subjek={}\n{}", to, subject, textBody);
        }
        if (!enabled) {
            throw new IllegalStateException("Pengiriman email sedang dinonaktifkan (app.mail.enabled=false).");
        }
        if (apiKey.isEmpty() || senderEmail.isEmpty()) {
            throw new IllegalStateException("BREVO_API_KEY / BREVO_SENDER_EMAIL belum dikonfigurasi.");
        }

        sendViaBrevo(to, subject, textBody, htmlBody);
    }

    private void sendViaBrevo(String to, String subject, String textBody, String htmlBody) {
        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", senderName, "email", senderEmail));
        body.put("to", List.of(Map.of("email", to)));
        body.put("subject", subject);
        if (htmlBody != null && !htmlBody.isBlank()) {
            body.put("htmlContent", htmlBody);
        }
        if (textBody != null && !textBody.isBlank()) {
            body.put("textContent", textBody);
        }

        restClient.post()
                .uri("/smtp/email")
                .header("api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }
}
