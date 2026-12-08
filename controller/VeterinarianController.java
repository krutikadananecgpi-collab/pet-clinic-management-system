package com.petclinic.controller;

import com.petclinic.dto.request.ScheduleRequest;
import com.petclinic.dto.request.VetCreateRequest;
import com.petclinic.dto.request.VetUpdateRequest;
import com.petclinic.dto.response.ScheduleResponse;
import com.petclinic.dto.response.SlotResponse;
import com.petclinic.dto.response.VetResponse;
import com.petclinic.service.VeterinarianService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "4. Veterinarians & Schedules")
@RestController
@RequestMapping("/api/veterinarians")
@RequiredArgsConstructor
public class VeterinarianController {

    private final VeterinarianService vetService;

    @Operation(summary = "Vet directory (public). includeUnavailable=true is for admin screens")
    @GetMapping
    public List<VetResponse> list(@RequestParam(required = false) Long specializationId,
                                  @RequestParam(required = false) String q,
                                  @RequestParam(defaultValue = "false") boolean includeUnavailable) {
        return vetService.list(specializationId, q, !includeUnavailable);
    }

    @Operation(summary = "Logged-in vet's own profile")
    @GetMapping("/me")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public VetResponse me() {
        return vetService.me();
    }

    @GetMapping("/{id}")
    public VetResponse get(@PathVariable Long id) {
        return vetService.get(id);
    }

    @Operation(summary = "Available time slots for a date (yyyy-MM-dd)")
    @GetMapping("/{id}/slots")
    public List<SlotResponse> slots(@PathVariable Long id,
                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return vetService.slots(id, date);
    }

    @Operation(summary = "Admin registers a veterinarian (creates the login account too)")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public VetResponse create(@Valid @RequestBody VetCreateRequest req) {
        return vetService.create(req);
    }

    @Operation(summary = "Admin updates profile, consultation fee and availability")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public VetResponse update(@PathVariable Long id, @Valid @RequestBody VetUpdateRequest req) {
        return vetService.update(id, req);
    }

    @GetMapping("/{id}/schedules")
    @PreAuthorize("isAuthenticated()")
    public List<ScheduleResponse> schedules(@PathVariable Long id) {
        return vetService.schedules(id);
    }

    @Operation(summary = "Replace a vet's weekly schedule (admin / receptionist)")
    @PutMapping("/{id}/schedules")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public List<ScheduleResponse> replaceSchedules(@PathVariable Long id, @Valid @RequestBody List<@Valid ScheduleRequest> blocks) {
        return vetService.replaceSchedules(id, blocks);
    }
}
