package com.petclinic.controller;

import com.petclinic.dto.ApiMessage;
import com.petclinic.dto.response.NotificationResponse;
import com.petclinic.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "13. Notifications")
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService service;

    @GetMapping
    public List<NotificationResponse> mine() {
        return service.mine();
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unread() {
        return Map.of("count", service.unreadCount());
    }

    @PutMapping("/{id}/read")
    public ApiMessage read(@PathVariable Long id) {
        service.markRead(id);
        return new ApiMessage("Marked as read");
    }

    @PutMapping("/read-all")
    public ApiMessage readAll() {
        service.markAllRead();
        return new ApiMessage("All notifications marked as read");
    }
}
