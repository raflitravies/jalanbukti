package com.jalanbukti.notification.application;

import com.jalanbukti.casework.domain.CaseEntity;
import com.jalanbukti.casework.domain.CaseStatus;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Titik masuk notifikasi. Dipanggil dari controller setelah sebuah peristiwa kasus tercatat.
 * Notifikasi dan email dibuat SETELAH transaksi utama berhasil commit (lihat NotificationDispatcher),
 * jadi kegagalan notifikasi tidak pernah membatalkan aksi pengguna.
 */
@Service
public class NotificationService {

    private final ApplicationEventPublisher publisher;

    public NotificationService(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    public void onCaseEvent(String eventType, CaseEntity c) {
        publisher.publishEvent(new CaseEventNotification(
                eventType,
                c.getId(),
                c.getCaseNumber(),
                c.getTitle(),
                c.getReporterId(),
                c.getInstitutionId(),
                c.getStatus()
        ));
    }

    public record CaseEventNotification(
            String eventType,
            UUID caseId,
            String caseNumber,
            String title,
            UUID reporterId,
            UUID institutionId,
            CaseStatus status
    ) {}
}
