package com.petclinic.controller;

import com.petclinic.dto.request.VaccinationRequest;
import com.petclinic.dto.response.VaccinationResponse;
import com.petclinic.service.VaccinationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "9. Vaccinations")
@RestController
@RequestMapping("/api/vaccinations")
@RequiredArgsConstructor
public class VaccinationController {

    private final VaccinationService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('VETERINARIAN','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public VaccinationResponse create(@Valid @RequestBody VaccinationRequest req) {
        return service.create(req);
    }

    @GetMapping("/my-vaccinations")
    @PreAuthorize("hasRole('OWNER')")
    public List<VaccinationResponse> mine() {
        return service.mine();
    }

    @GetMapping("/pet/{petId}")
    public List<VaccinationResponse> byPet(@PathVariable Long petId) {
        return service.byPet(petId);
    }

    @GetMapping("/due")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST','VETERINARIAN')")
    public List<VaccinationResponse> due(@RequestParam(defaultValue = "30") int days) {
        return service.due(days);
    }
}
