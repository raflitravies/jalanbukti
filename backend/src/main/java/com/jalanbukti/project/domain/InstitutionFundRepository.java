package com.jalanbukti.project.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface InstitutionFundRepository extends JpaRepository<InstitutionFund, UUID> {
    Optional<InstitutionFund> findByInstitutionIdAndFiscalYear(UUID institutionId, int fiscalYear);
}
