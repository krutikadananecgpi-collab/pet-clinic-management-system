package com.petclinic.controller;

import com.petclinic.dto.request.MedicalRecordRequest;
import com.petclinic.dto.response.MedicalRecordResponse;
import com.petclinic.service.MedicalRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "7. Medical Records")
@RestController
@RequestMapping("/api/medical-records")
@RequiredArgsConstructor
public class MedicalRecordController {

    private final MedicalRecordService service;

    @Operation(summary = "Vet saves consultation (diagnosis, notes, prescriptions, vaccinations, follow-up). Completes the appointment")
    @PostMapping
    @PreAuthorize("hasRole('VETERINARIAN')")
    @ResponseStatus(HttpStatus.CREATED)
    public MedicalRecordResponse create(@Valid @RequestBody MedicalRecordRequest req) {
        return service.create(req);
    }

    @GetMapping("/my-records")
    @PreAuthorize("hasRole('OWNER')")
    public List<MedicalRecordResponse> mine() {
        return service.mine();
    }

    @GetMapping("/vet")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public List<MedicalRecordResponse> byVet() {
        return service.byCurrentVet();
    }

    @GetMapping("/pet/{petId}")
    public List<MedicalRecordResponse> byPet(@PathVariable Long petId) {
        return service.byPet(petId);
    }

    @GetMapping("/appointment/{appointmentId}")
    public MedicalRecordResponse byAppointment(@PathVariable Long appointmentId) {
        return service.byAppointment(appointmentId);
    }

    @GetMapping("/{id}")
    public MedicalRecordResponse get(@PathVariable Long id) {
        return service.get(id);
    }
}
