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
    private final String brevoApiKey;
    private final String senderEmail;
    private final String senderName;
    private final String frontendUrl;

    public EmailVerificationService(
            @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
            @Value("${app.mail.sender-email:}") String senderEmail,
            @Value("${app.mail.sender-name:Pantau Publik}") String senderName,
            @Value("${app.frontend-origin:http://localhost:3000}") String frontendUrl) {
        this.restClient = RestClient.builder()
                .baseUrl("https://api.brevo.com/v3")
                .build();
        this.brevoApiKey = brevoApiKey == null ? "" : brevoApiKey.trim();
        this.senderEmail = senderEmail == null ? "" : senderEmail.trim();
        this.senderName = (senderName == null || senderName.isBlank()) ? "Pantau Publik" : senderName.trim();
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
        String safeName = escapeHtml(recipientName);
        String html = """
                <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0F172A">
                  <h2 style="color:#0E1B2A">Verifikasi Akun Pantau Publik</h2>
                  <p>Halo <strong>%s</strong>,</p>
                  <p>Terima kasih telah mendaftar sebagai Warga Pelapor di Pantau Publik. Klik tombol di bawah untuk mengaktifkan akun Anda (berlaku 24 jam):</p>
                  <p style="margin:24px 0">
                    <a href="%s" style="background:#237A75;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;display:inline-block">
                      Verifikasi Email Sekarang
                    </a>
                  </p>
                  <p style="font-size:13px;color:#475569">Jika tombol tidak berfungsi, salin tautan berikut ke browser Anda:<br/>%s</p>
                </div>
                """.formatted(safeName, verifyLink, verifyLink);

        sendHtmlEmail(recipientEmail, recipientName, "Verifikasi Email Akun Pantau Publik", html, verifyLink);
    }

    public void sendPasswordResetEmail(String toEmail, String name, String rawToken) {
        String resetUrl = frontendUrl + "/reset-password?token=" + rawToken;
        String subject = "Atur Ulang Kata Sandi Akun Pantau Publik";
        String html = """
                <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0E1B2A">
                  <h2 style="margin:0 0 12px">Halo %s,</h2>
                  <p style="line-height:1.6">Kami menerima permintaan untuk mengatur ulang kata sandi akun Pantau Publik Anda. Klik tombol di bawah untuk membuat kata sandi baru (berlaku 1 jam):</p>
                  <p style="margin:24px 0">
                    <a href="%s" style="background:#1F7A75;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;display:inline-block">
                      Atur Ulang Kata Sandi
                    </a>
                  </p>
                  <p style="font-size:13px;color:#475569;line-height:1.5">Jika tautan tidak bisa diklik, salin URL berikut ke browser Anda:<br/>%s</p>
                  <p style="font-size:12px;color:#64748B;margin-top:24px">Jika Anda tidak merasa meminta pengaturan ulang kata sandi, abaikan email ini.</p>
                </div>
                """.formatted(escapeHtml(name), resetUrl, resetUrl);

        sendHtmlEmail(toEmail, name, subject, html, resetUrl);
    }

    private void sendHtmlEmail(
            String recipientEmail,
            String recipientName,
            String subject,
            String html,
            String devLink) {
        if (brevoApiKey.isEmpty() || senderEmail.isEmpty()) {
            log.info("[DEV-MAIL] {} untuk {} -> {}", subject, recipientEmail, devLink);
            return;
        }

        try {
            restClient.post()
                    .uri("/smtp/email")
                    .header("api-key", brevoApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of("name", senderName, "email", senderEmail),
                            "to", List.of(Map.of("email", recipientEmail, "name", recipientName)),
                            "subject", subject,
                            "htmlContent", html
                    ))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.error("Gagal mengirim email ({}) ke {}: {}", subject, recipientEmail, ex.getMessage());
            throw new IllegalStateException("Gagal mengirim email. Silakan coba lagi beberapa saat.");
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