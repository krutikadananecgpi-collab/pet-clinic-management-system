package com.petclinic.dto.response;

import com.petclinic.entity.Notification;

import java.time.LocalDateTime;

public record NotificationResponse(Long id, String title, String message, boolean read, LocalDateTime createdAt) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getTitle(), n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}
