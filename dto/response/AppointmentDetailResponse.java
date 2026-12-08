package com.petclinic.dto.response;

import java.util.List;

/** Single appointment with its audit trail, consultation record and invoice (if any). */
public record AppointmentDetailResponse(AppointmentResponse appointment,
                                        List<StatusHistoryResponse> history,
                                        MedicalRecordResponse medicalRecord,
                                        PaymentResponse payment) {
}
