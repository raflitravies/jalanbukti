package com.jalanbukti.casework.domain;

import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;

import java.util.Map;
import java.util.Set;

public final class CaseStateMachine {

    private static final Map<CaseStatus, Set<CaseStatus>> ALLOWED_TRANSITIONS = Map.of(
            CaseStatus.SCREENING, Set.of(
                    CaseStatus.NEEDS_INFO,
                    CaseStatus.WAITING_INSTITUTION,
                    CaseStatus.IN_REVIEW,
                    CaseStatus.CLOSED
            ),
            CaseStatus.NEEDS_INFO, Set.of(CaseStatus.SCREENING),
            CaseStatus.WAITING_INSTITUTION, Set.of(CaseStatus.IN_REVIEW),
            CaseStatus.IN_REVIEW, Set.of(
                    CaseStatus.NEEDS_INFO,
                    CaseStatus.CORRECTION,
                    CaseStatus.CLOSED
            ),
            CaseStatus.CORRECTION, Set.of(CaseStatus.IN_REVIEW),
            CaseStatus.CLOSED, Set.of()
    );

    private CaseStateMachine() {}

    public static void assertCanTransition(CaseStatus current, CaseStatus target) {
        Set<CaseStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(target)) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INVALID_CASE_TRANSITION",
                    "Transisi status kasus dari " + current + " ke " + target + " tidak diizinkan."
            );
        }
    }
}