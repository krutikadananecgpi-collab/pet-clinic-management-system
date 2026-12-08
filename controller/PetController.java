package com.petclinic.controller;

import com.petclinic.dto.request.PetRequest;
import com.petclinic.dto.response.PetHistoryResponse;
import com.petclinic.dto.response.PetResponse;
import com.petclinic.service.PetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Tag(name = "3. Pets")
@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
public class PetController {

    private final PetService petService;

    @Operation(summary = "Owner adds a pet")
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    @ResponseStatus(HttpStatus.CREATED)
    public PetResponse create(@Valid @RequestBody PetRequest req) {
        return petService.create(req);
    }

    @Operation(summary = "Owner's own pets")
    @GetMapping("/my-pets")
    @PreAuthorize("hasRole('OWNER')")
    public List<PetResponse> myPets() {
        return petService.myPets();
    }

    @Operation(summary = "All pets (staff) with search")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST','VETERINARIAN')")
    public List<PetResponse> all(@RequestParam(required = false) String q) {
        return petService.all(q);
    }

    @GetMapping("/{id}")
    public PetResponse get(@PathVariable Long id) {
        return petService.get(id);
    }

    @Operation(summary = "Complete medical history of a pet")
    @GetMapping("/{id}/history")
    public PetHistoryResponse history(@PathVariable Long id) {
        return petService.history(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public PetResponse update(@PathVariable Long id, @Valid @RequestBody PetRequest req) {
        return petService.update(id, req);
    }

    @PostMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public PetResponse uploadPhoto(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return petService.uploadPhoto(id, file);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        petService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
