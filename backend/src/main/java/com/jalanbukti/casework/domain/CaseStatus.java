package com.jalanbukti.casework.domain;

public enum CaseStatus {
    SCREENING,
    NEEDS_INFO,
    WAITING_INSTITUTION,
    IN_REVIEW,
    CORRECTION,
    CLOSED;


    public boolean isVisibleToInstitution() {
        return this == WAITING_INSTITUTION
                || this == IN_REVIEW
                || this == CORRECTION
                || this == CLOSED;
    }
}