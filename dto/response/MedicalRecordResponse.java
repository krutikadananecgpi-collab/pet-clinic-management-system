package com.petclinic.dto.response;

import com.petclinic.entity.MedicalRecord;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record MedicalRecordResponse(Long id, Long appointmentId, LocalDate visitDate, Long petId, String petName,
                                    Long vetId, String vetName, String symptoms, String diagnosis,
                                    String treatmentNotes, Double weightKg, Double temperatureC,
                                    LocalDate followUpDate, LocalDateTime createdAt,
                                    List<PrescriptionResponse> prescriptions) {

    public static MedicalRecordResponse from(MedicalRecord r) {
        return new MedicalRecordResponse(r.getId(), r.getAppointment().getId(), r.getAppointment().getAppointmentDate(),
                r.getPet().getId(), r.getPet().getName(), r.getVeterinarian().getId(),
                r.getVeterinarian().getUser().getFullName(), r.getSymptoms(), r.getDiagnosis(),
                r.getTreatmentNotes(), r.getWeightKg(), r.getTemperatureC(), r.getFollowUpDate(), r.getCreatedAt(),
                r.getPrescriptions().stream().map(PrescriptionResponse::from).toList());
    }
}
