package com.petclinic.controller;

import com.petclinic.dto.request.PrescriptionRequest;
import com.petclinic.dto.response.PrescriptionResponse;
import com.petclinic.service.PrescriptionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "8. Prescriptions")
@RestController
@RequestMapping("/api/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService service;

    @PostMapping
    @PreAuthorize("hasRole('VETERINARIAN')")
    @ResponseStatus(HttpStatus.CREATED)
    public PrescriptionResponse add(@Valid @RequestBody PrescriptionRequest req) {
        return service.add(req);
    }

    @GetMapping("/my-prescriptions")
    @PreAuthorize("hasRole('OWNER')")
    public List<PrescriptionResponse> mine() {
        return service.mine();
    }

    @GetMapping("/pet/{petId}")
    public List<PrescriptionResponse> byPet(@PathVariable Long petId) {
        return service.byPet(petId);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
