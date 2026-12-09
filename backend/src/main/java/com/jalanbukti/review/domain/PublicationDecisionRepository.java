package com.jalanbukti.review.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PublicationDecisionRepository extends JpaRepository<PublicationDecision, UUID> {}