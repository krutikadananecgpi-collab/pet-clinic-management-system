package com.petclinic.controller;

import com.petclinic.dto.ApiMessage;
import com.petclinic.dto.request.ChangePasswordRequest;
import com.petclinic.dto.request.UpdateProfileRequest;
import com.petclinic.service.ProfileService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "2. Profile & Settings")
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public Map<String, Object> get() {
        return profileService.myProfile();
    }

    @PutMapping
    public Map<String, Object> update(@Valid @RequestBody UpdateProfileRequest req) {
        return profileService.update(req);
    }

    @PutMapping("/password")
    public ApiMessage changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        profileService.changePassword(req);
        return new ApiMessage("Password changed successfully");
    }
}
