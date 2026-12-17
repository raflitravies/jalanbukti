package com.jalanbukti.evidence.infrastructure;

import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class EvidenceStorageService {

    private final String supabaseUrl;
    private final String serviceRoleKey;
    private final String bucket;
    private final HttpClient httpClient;
    private final Path localFallbackDir;

    public EvidenceStorageService(
            @Value("${app.supabase.url:}") String supabaseUrl,
            @Value("${app.supabase.service-role-key:}") String serviceRoleKey,
            @Value("${app.supabase.storage-bucket:jalanbukti-evidence}") String bucket,
            @Value("${app.storage.require-supabase:false}") boolean requireSupabase) throws IOException {
        this.supabaseUrl = supabaseUrl.endsWith("/") ? supabaseUrl.substring(0, supabaseUrl.length() - 1) : supabaseUrl;
        this.serviceRoleKey = serviceRoleKey;
        this.bucket = bucket;
        this.httpClient = HttpClient.newHttpClient();

        if (requireSupabase && !isSupabaseConfigured()) {
            throw new IllegalStateException(
                    "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi pada profil prod; "
                            + "penyimpanan lokal tidak boleh dipakai untuk bukti.");
        }

        this.localFallbackDir = Path.of(System.getProperty("java.io.tmpdir"), "jalanbukti-dev-storage");
        Files.createDirectories(this.localFallbackDir);
    }

    public String getBucket() {
        return bucket;
    }

    public void upload(String objectPath, byte[] bytes, String contentType) {
        if (isSupabaseConfigured()) {
            try {
                String uploadUrl = supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectPath;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(uploadUrl))
                        .header("Authorization", "Bearer " + serviceRoleKey)
                        .header("apikey", serviceRoleKey)
                        .header("Content-Type", contentType)
                        .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                    throw new BusinessException(
                            HttpStatus.BAD_GATEWAY,
                            "STORAGE_UPLOAD_FAILED",
                            "Gagal mengunggah bukti ke object storage (" + resp.statusCode() + ")."
                    );
                }
                return;
            } catch (BusinessException ex) {
                throw ex;
            } catch (Exception ex) {
                throw new BusinessException(
                        HttpStatus.BAD_GATEWAY,
                        "STORAGE_UPLOAD_FAILED",
                        "Terjadi kesalahan koneksi ke object storage."
                );
            }
        }

        try {
            Path target = localFallbackDir.resolve(objectPath).normalize();
            if (!target.startsWith(localFallbackDir)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_STORAGE_PATH", "Path penyimpanan tidak valid.");
            }
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "LOCAL_STORAGE_ERROR", "Gagal menyimpan file sementara.");
        }
    }

    public void delete(String objectPath) {
        if (isSupabaseConfigured()) {
            try {
                String deleteUrl = supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectPath;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(deleteUrl))
                        .header("Authorization", "Bearer " + serviceRoleKey)
                        .header("apikey", serviceRoleKey)
                        .DELETE()
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() >= 300 && resp.statusCode() != 404) {
                    throw new BusinessException(
                            HttpStatus.BAD_GATEWAY,
                            "STORAGE_DELETE_FAILED",
                            "Gagal menghapus bukti dari object storage (" + resp.statusCode() + ")."
                    );
                }
                return;
            } catch (BusinessException ex) {
                throw ex;
            } catch (Exception ex) {
                throw new BusinessException(
                        HttpStatus.BAD_GATEWAY,
                        "STORAGE_DELETE_FAILED",
                        "Terjadi kesalahan koneksi ke object storage."
                );
            }
        }

        try {
            Path target = localFallbackDir.resolve(objectPath).normalize();
            if (!target.startsWith(localFallbackDir)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_STORAGE_PATH", "Path penyimpanan tidak valid.");
            }
            Files.deleteIfExists(target);
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "LOCAL_STORAGE_ERROR", "Gagal menghapus file sementara.");
        }
    }

    public byte[] download(String objectPath) {
        if (isSupabaseConfigured()) {
            try {
                String downloadUrl = supabaseUrl + "/storage/v1/object/authenticated/" + bucket + "/" + objectPath;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(downloadUrl))
                        .header("Authorization", "Bearer " + serviceRoleKey)
                        .header("apikey", serviceRoleKey)
                        .GET()
                        .build();

                HttpResponse<byte[]> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
                if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                    throw new BusinessException(
                            HttpStatus.NOT_FOUND,
                            "EVIDENCE_FILE_NOT_FOUND",
                            "File bukti tidak ditemukan di penyimpanan."
                    );
                }
                return resp.body();
            } catch (BusinessException ex) {
                throw ex;
            } catch (Exception ex) {
                throw new BusinessException(
                        HttpStatus.BAD_GATEWAY,
                        "STORAGE_DOWNLOAD_FAILED",
                        "Gagal mengambil file dari object storage."
                );
            }
        }

        try {
            Path target = localFallbackDir.resolve(objectPath).normalize();
            if (!target.startsWith(localFallbackDir) || !Files.exists(target)) {
                throw new BusinessException(HttpStatus.NOT_FOUND, "EVIDENCE_FILE_NOT_FOUND", "File bukti tidak ditemukan.");
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "LOCAL_STORAGE_ERROR", "Gagal membaca file bukti.");
        }
    }

    private boolean isSupabaseConfigured() {
        return !supabaseUrl.isBlank() && !serviceRoleKey.isBlank();
    }
}