package com.petclinic.controller;

import com.petclinic.dto.request.StaffCreateRequest;
import com.petclinic.dto.response.UserResponse;
import com.petclinic.enums.Role;
import com.petclinic.service.UserAdminService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "12. User Management (Admin)")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserAdminService service;

    @GetMapping
    public List<UserResponse> list(@RequestParam(required = false) Role role, @RequestParam(required = false) String q) {
        return service.list(role, q);
    }

    @PostMapping("/staff")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createStaff(@Valid @RequestBody StaffCreateRequest req) {
        return service.createStaff(req);
    }

    @PutMapping("/{id}/toggle-active")
    public UserResponse toggle(@PathVariable Long id) {
        return service.toggleActive(id);
    }
}
