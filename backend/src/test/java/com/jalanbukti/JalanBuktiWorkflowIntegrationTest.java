package com.jalanbukti;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class JalanBuktiWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EntityManager entityManager;

    private static final String PROJECT_ID = "22222222-2222-2222-2222-222222222201";
    private static final String WORK_ITEM_ID = "33333333-3333-3333-3333-333333333301";
    private static final String CASE_JB005_SCREENING = "44444444-4444-4444-4444-444444444405";
    private static final String CASE_JB003_WAITING = "44444444-4444-4444-4444-444444444403";

    @Test
    void registerCreatesCitizenAndRejectsDuplicateEmail() throws Exception {
        String body = """
                {"name":"Warga Baru","email":"baru@jalanbukti.demo","password":"Passw0rd!"}
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("CITIZEN"));
        entityManager.flush();

        mockMvc.perform(post("/api/v1/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void institutionResponseIsNotPublicUntilReviewerApproves() throws Exception {
        Cookie institutionCookie = loginAs("institution@jalanbukti.demo");
        Cookie reviewerCookie = loginAs("reviewer@jalanbukti.demo");

        mockMvc.perform(post("/api/v1/institution/cases/" + CASE_JB003_WAITING + "/response")
                        .cookie(institutionCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"responseText":"[SIMULATED] Tanggapan uji publikasi."}
                                """))
                .andExpect(status().isOk());
        entityManager.flush();

        mockMvc.perform(get("/api/v1/public/cases/" + CASE_JB003_WAITING))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.institutionResponses.length()").value(0));

        MvcResult ws = mockMvc.perform(get("/api/v1/institution/cases/" + CASE_JB003_WAITING)
                        .cookie(institutionCookie))
                .andExpect(status().isOk())
                .andReturn();
        String responseId = objectMapper.readTree(ws.getResponse().getContentAsString())
                .get("institutionResponses").get(0).get("id").asText();

        mockMvc.perform(post("/api/v1/review/responses/" + responseId + "/publication-decision")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision":"APPROVED","reason":"Layak publikasi."}
                                """))
                .andExpect(status().isOk());
        entityManager.flush();

        mockMvc.perform(get("/api/v1/public/cases/" + CASE_JB003_WAITING))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.institutionResponses.length()").value(1));
    }

    private Cookie loginAs(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"Demo1234!"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie authCookie = result.getResponse().getCookie("jb_access_token");
        assertThat(authCookie).isNotNull();
        return authCookie;
    }

    @Test
    void publicEndpointsFilterUnapprovedCases() throws Exception {
        mockMvc.perform(get("/api/v1/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].projectCode").value("JB-2026-001"));

        // JB-005 has PENDING publication_status and must not be publicly accessible
        mockMvc.perform(get("/api/v1/public/cases/" + CASE_JB005_SCREENING))
                .andExpect(status().isNotFound());
    }

    @Test
    void roleAuthorizationEnforcedAcrossWorkspaces() throws Exception {
        Cookie citizenCookie = loginAs("citizen@jalanbukti.demo");
        Cookie institutionCookie = loginAs("institution@jalanbukti.demo");

        // Citizen cannot access reviewer queue
        mockMvc.perform(get("/api/v1/review/cases").cookie(citizenCookie))
                .andExpect(status().isForbidden());

        // Citizen cannot submit institutional response
        mockMvc.perform(post("/api/v1/institution/cases/" + CASE_JB003_WAITING + "/response")
                        .cookie(citizenCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"responseText":"Unauthorized response"}
                                """))
                .andExpect(status().isForbidden());

        // Institution cannot access cases still in SCREENING
        mockMvc.perform(get("/api/v1/institution/cases/" + CASE_JB005_SCREENING)
                        .cookie(institutionCookie))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidStateTransitionsAreRejectedWith409() throws Exception {
        Cookie institutionCookie = loginAs("institution@jalanbukti.demo");

        // JB-003 is in WAITING_INSTITUTION; institution cannot submit corrective action before CORRECTION
        mockMvc.perform(post("/api/v1/institution/cases/" + CASE_JB003_WAITING + "/resolution")
                        .cookie(institutionCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"description":"Premature corrective action"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVALID_CASE_TRANSITION"));
    }

    @Test
    void invalidFileMagicBytesRejected() throws Exception {
        Cookie citizenCookie = loginAs("budi.santoso@jalanbukti.demo");

        MockMultipartFile fakePdf = new MockMultipartFile(
                "file",
                "malicious.pdf",
                "application/pdf",
                "NOT_A_REAL_PDF_HEADER".getBytes()
        );

        mockMvc.perform(multipart("/api/v1/cases/" + CASE_JB005_SCREENING + "/evidence")
                        .file(fakePdf)
                        .cookie(citizenCookie)
                        .with(csrf()))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.code").value("INVALID_FILE_SIGNATURE"));
    }

    @Test
    void fullEndToEndAccountabilityWorkflowAndPrivateEvidenceIsolation() throws Exception {
        Cookie citizenCookie = loginAs("citizen@jalanbukti.demo");
        Cookie reviewerCookie = loginAs("reviewer@jalanbukti.demo");
        Cookie institutionCookie = loginAs("institution@jalanbukti.demo");

        // 1. Citizen submits report
        MvcResult createRes = mockMvc.perform(post("/api/v1/cases")
                        .cookie(citizenCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "projectId": "%s",
                                  "workItemId": "%s",
                                  "title": "[SIMULASI] Pengujian E2E Kerusakan Lapisan Aspal",
                                  "description": "Deskripsi pengujian alur lengkap."
                                }
                                """.formatted(PROJECT_ID, WORK_ITEM_ID)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SCREENING"))
                .andReturn();

        String caseId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asText();

        // 2. Citizen uploads valid PNG evidence (starts with PNG magic bytes)
        byte[] validPngHeader = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
        MockMultipartFile validPng = new MockMultipartFile("file", "bukti-jalan.png", "image/png", validPngHeader);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/cases/" + caseId + "/evidence")
                        .file(validPng)
                        .cookie(citizenCookie)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andReturn();

        String evidenceId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).get("id").asText();

        // Private evidence must be forbidden to unauthenticated public observer
        mockMvc.perform(get("/api/v1/cases/" + caseId + "/evidence/" + evidenceId + "/file"))
                .andExpect(status().isForbidden());

        // 3. Reviewer approves publication of case & evidence, then forwards to institution
        mockMvc.perform(post("/api/v1/review/cases/" + caseId + "/publication-decision")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision":"APPROVED","reason":"Layak publikasi."}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/review/evidence/" + evidenceId + "/publication-decision")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision":"APPROVED","reason":"Foto relevan dan aman."}
                                """))
                .andExpect(status().isOk());

        // Now public observer can access approved evidence
        mockMvc.perform(get("/api/v1/cases/" + caseId + "/evidence/" + evidenceId + "/file"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/review/cases/" + caseId + "/forward")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"notes":"Lolos screening."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WAITING_INSTITUTION"));

        // 4. Institution responds
        mockMvc.perform(post("/api/v1/institution/cases/" + caseId + "/response")
                        .cookie(institutionCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"responseText":"[SIMULATED] Tim lapangan akan menindaklanjuti."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_REVIEW"));

        // 5. Reviewer requests corrective action
        mockMvc.perform(post("/api/v1/review/cases/" + caseId + "/request-correction")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"reason":"Diperlukan dokumentasi perbaikan lapangan."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CORRECTION"));

        // 6. Institution submits corrective action
        mockMvc.perform(post("/api/v1/institution/cases/" + caseId + "/resolution")
                        .cookie(institutionCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"description":"[SIMULATED] Perbaikan lapisan permukaan selesai."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_REVIEW"));

        // 7. Reviewer closes case with outcome
        mockMvc.perform(post("/api/v1/review/cases/" + caseId + "/close")
                        .cookie(reviewerCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"outcome":"RESOLVED_WITH_EVIDENCE","closureReason":"Didukung bukti tindak lanjut."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"))
                .andExpect(jsonPath("$.outcome").value("RESOLVED_WITH_EVIDENCE"));
        entityManager.flush();

        // 8. Public timeline reflects complete trail
        MvcResult publicRes = mockMvc.perform(get("/api/v1/public/cases/" + caseId))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode body = objectMapper.readTree(publicRes.getResponse().getContentAsString());
        assertThat(body.get("timeline").size()).isGreaterThanOrEqualTo(6);
    }

    @Test
    void logoutRevokesTheToken() throws Exception {
        Cookie cookie = loginAs("citizen@jalanbukti.demo");

        mockMvc.perform(get("/api/v1/auth/me").cookie(cookie))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/auth/logout").cookie(cookie).with(csrf()))
                .andExpect(status().isNoContent());
        entityManager.flush();

        mockMvc.perform(get("/api/v1/auth/me").cookie(cookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCannotDeactivateDemoAccounts() throws Exception {
        Cookie admin = loginAs("admin@jalanbukti.demo");

        mockMvc.perform(patch("/api/v1/admin/users/11111111-1111-1111-1111-111111111102/toggle-active")
                        .cookie(admin)
                        .with(csrf()))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void unverifiedCitizenCannotLoginUntilEmailVerified() throws Exception {
        String email = "belum.verifikasi@example.test";

        mockMvc.perform(post("/api/v1/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Warga Uji","email":"%s","password":"Passw0rd!"}
                                """.formatted(email)))
                .andExpect(status().isCreated());
        entityManager.flush();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"Passw0rd!"}
                                """.formatted(email)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("EMAIL_NOT_VERIFIED"));
    }
}