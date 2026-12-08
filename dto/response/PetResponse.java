package com.petclinic.dto.response;

import com.petclinic.entity.Pet;
import com.petclinic.enums.PetGender;

import java.time.LocalDateTime;

public record PetResponse(Long id, String name, String species, String breed, Integer age, PetGender gender,
                          Double weightKg, String color, String allergies, String photoUrl,
                          Long ownerId, String ownerName, String ownerPhone, String ownerEmail,
                          LocalDateTime createdAt) {

    public static PetResponse from(Pet p) {
        var u = p.getOwner().getUser();
        return new PetResponse(p.getId(), p.getName(), p.getSpecies(), p.getBreed(), p.getAge(), p.getGender(),
                p.getWeightKg(), p.getColor(), p.getAllergies(), p.getPhotoUrl(),
                p.getOwner().getId(), u.getFullName(), u.getPhone(), u.getEmail(), p.getCreatedAt());
    }
}
