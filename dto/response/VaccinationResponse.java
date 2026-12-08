package com.petclinic.dto.response;

import com.petclinic.entity.Vaccination;

import java.time.LocalDate;

public record VaccinationResponse(Long id, Long petId, String petName, String petSpecies, String vetName,
                                  Long appointmentId, String vaccineName, Integer doseNumber, LocalDate dateGiven,
                                  LocalDate nextDueDate, String batchNumber, String notes, boolean overdue) {

    public static VaccinationResponse from(Vaccination v) {
        boolean overdue = v.getNextDueDate() != null && v.getNextDueDate().isBefore(LocalDate.now());
        return new VaccinationResponse(v.getId(), v.getPet().getId(), v.getPet().getName(), v.getPet().getSpecies(),
                v.getVeterinarian() != null ? v.getVeterinarian().getUser().getFullName() : null,
                v.getAppointment() != null ? v.getAppointment().getId() : null,
                v.getVaccineName(), v.getDoseNumber(), v.getDateGiven(), v.getNextDueDate(),
                v.getBatchNumber(), v.getNotes(), overdue);
    }
}
