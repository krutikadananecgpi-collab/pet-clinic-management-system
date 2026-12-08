package com.petclinic.entity;

import com.petclinic.enums.AppointmentStatus;
import jakarta.persistence.*;
import lombok.*;

/** Audit trail: every status change of an appointment is recorded here. */
@Entity
@Table(name = "appointment_status_history", indexes = {
        @Index(name = "idx_history_appt", columnList = "appointment_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentStatusHistory extends BaseEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    @Enumerated(EnumType.STRING)
    @Column(name = "from_status", length = 20)
    private AppointmentStatus fromStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "to_status", nullable = false, length = 20)
    private AppointmentStatus toStatus;

    @Column(name = "changed_by", length = 120)
    private String changedBy;

    @Column(length = 255)
    private String note;
}
