package com.petclinic.dto.response;

import com.petclinic.entity.AppointmentStatusHistory;
import com.petclinic.enums.AppointmentStatus;

import java.time.LocalDateTime;

public record StatusHistoryResponse(AppointmentStatus fromStatus, AppointmentStatus toStatus,
                                    String changedBy, String note, LocalDateTime changedAt) {
    public static StatusHistoryResponse from(AppointmentStatusHistory h) {
        return new StatusHistoryResponse(h.getFromStatus(), h.getToStatus(), h.getChangedBy(), h.getNote(), h.getCreatedAt());
    }
}
