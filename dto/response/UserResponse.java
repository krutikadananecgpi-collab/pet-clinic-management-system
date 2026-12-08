package com.petclinic.dto.response;

import com.petclinic.entity.User;
import com.petclinic.enums.Role;

import java.time.LocalDateTime;

/** Public view of a user. The password hash is intentionally NOT included. */
public record UserResponse(Long id, String fullName, String email, String phone, Role role,
                           boolean active, LocalDateTime createdAt) {

    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole(),
                u.isActive(), u.getCreatedAt());
    }
}
