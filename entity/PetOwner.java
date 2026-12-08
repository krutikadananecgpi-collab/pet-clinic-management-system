package com.petclinic.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "pet_owners")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PetOwner extends BaseEntity {

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 255)
    private String address;

    @Column(length = 60)
    private String city;

    @Column(name = "emergency_contact", length = 15)
    private String emergencyContact;
}
