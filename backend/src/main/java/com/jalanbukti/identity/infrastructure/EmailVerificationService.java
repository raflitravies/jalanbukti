package com.jalanbukti.identity.infrastructure;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@Service
public class EmailVerificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final RestClient restClient;
    private final String resendApiKey;
    private final String mailFrom;
    private final String frontendUrl;

    public EmailVerificationService(
            @Value("${app.mail.resend-api-key:}") String resendApiKey,
            @Value("${app.mail.from:JalanBukti <onboarding@resend.dev>}") String mailFrom,
            @Value("${app.frontend-origin:http://localhost:3000}") String frontendUrl) {
        this.restClient = RestClient.builder()
                .baseUrl("https://api.resend.com")
                .build();
        this.resendApiKey = resendApiKey == null ? "" : resendApiKey.trim();
        this.mailFrom = mailFrom;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    public String generateRawToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 tidak tersedia", e);
        }
    }

    public void sendVerificationEmail(String recipientEmail, String recipientName, String rawToken) {
        String verifyLink = frontendUrl + "/verify-email?token=" + rawToken;

        if (resendApiKey.isEmpty()) {
            log.info("[DEV-MAIL] Verifikasi email untuk {} -> {}", recipientEmail, verifyLink);
            return;
        }

        String safeName = escapeHtml(recipientName);
        String html = """
                <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0F172A">
                  <h2 style="color:#0E1B2A">Verifikasi Akun JalanBukti</h2>
                  <p>Halo <strong>%s</strong>,</p>
                  <p>Terima kasih telah mendaftar sebagai Warga Pelapor di JalanBukti. Klik tombol di bawah untuk mengaktifkan akun Anda (berlaku 24 jam):</p>
                  <p style="margin:24px 0">
                    <a href="%s" style="background:#237A75;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;display:inline-block">
                      Verifikasi Email Sekarang
                    </a>
                  </p>
                  <p style="font-size:13px;color:#475569">Jika tombol tidak berfungsi, salin tautan berikut ke browser Anda:<br/>%s</p>
                </div>
                """.formatted(safeName, verifyLink, verifyLink);

        try {
            restClient.post()
                    .uri("/emails")
                    .header("Authorization", "Bearer " + resendApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "from", mailFrom,
                            "to", List.of(recipientEmail),
                            "subject", "Verifikasi Email Akun JalanBukti",
                            "html", html
                    ))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.error("Gagal mengirim email verifikasi ke {}: {}", recipientEmail, ex.getMessage());
            throw new IllegalStateException("Gagal mengirim email verifikasi. Silakan coba lagi beberapa saat.");
        }
    }

    private String escapeHtml(String input) {
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}