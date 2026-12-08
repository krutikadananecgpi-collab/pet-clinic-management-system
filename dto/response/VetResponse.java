package com.petclinic.dto.response;

import com.petclinic.entity.Veterinarian;

import java.math.BigDecimal;
import java.util.List;

public record VetResponse(Long id, Long userId, String fullName, String email, String phone,
                          Long specializationId, String specializationName, String qualification,
                          Integer experienceYears, BigDecimal consultationFee, String bio,
                          boolean available, boolean accountActive, List<ScheduleResponse> schedules) {

    public static VetResponse from(Veterinarian v, List<ScheduleResponse> schedules) {
        var u = v.getUser();
        var s = v.getSpecialization();
        return new VetResponse(v.getId(), u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                s != null ? s.getId() : null, s != null ? s.getName() : null, v.getQualification(),
                v.getExperienceYears(), v.getConsultationFee(), v.getBio(), v.isAvailable(), u.isActive(), schedules);
    }
}
