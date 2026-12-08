package com.petclinic.controller;

import com.petclinic.dto.request.LoginRequest;
import com.petclinic.dto.request.RegisterRequest;
import com.petclinic.dto.response.AuthResponse;
import com.petclinic.dto.response.UserResponse;
import com.petclinic.service.AuthService;
import com.petclinic.service.CurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@Tag(name = "1. Authentication")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final CurrentUserService currentUser;

    @Operation(summary = "Register a new pet owner account")
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @Operation(summary = "Login (any role) and receive a JWT")
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @Operation(summary = "Currently logged-in user")
    @GetMapping("/me")
    public UserResponse me() {
        return UserResponse.from(currentUser.getUser());
    }
}
