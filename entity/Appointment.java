package com.petclinic.entity;

import com.petclinic.enums.AppointmentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "appointments", indexes = {
        @Index(name = "idx_appt_vet_date_time", columnList = "veterinarian_id, appointment_date, appointment_time"),
        @Index(name = "idx_appt_pet", columnList = "pet_id"),
        @Index(name = "idx_appt_status", columnList = "status"),
        @Index(name = "idx_appt_date", columnList = "appointment_date")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment extends BaseEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(optional = false)
    @JoinColumn(name = "veterinarian_id", nullable = false)
    private Veterinarian veterinarian;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "appointment_time", nullable = false)
    private LocalTime appointmentTime;

    @Column(nullable = false, length = 255)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AppointmentStatus status;

    /** Fee copied from the vet at booking time, so later fee changes don't alter old bills. */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal fee;

    /** Reason for rejection/cancellation or receptionist note. */
    @Column(length = 255)
    private String remarks;

    /** True when this appointment was created by a vet as a follow-up. */
    @Builder.Default
    @Column(name = "is_follow_up", nullable = false)
    private boolean followUp = false;

    @Column(name = "checked_in_at")
    private LocalDateTime checkedInAt;
}
