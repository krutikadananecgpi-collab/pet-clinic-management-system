package com.petclinic.controller;

import com.petclinic.dto.request.AppointmentRequest;
import com.petclinic.dto.request.RemarksRequest;
import com.petclinic.dto.request.RescheduleRequest;
import com.petclinic.dto.response.AppointmentDetailResponse;
import com.petclinic.dto.response.AppointmentResponse;
import com.petclinic.enums.AppointmentStatus;
import com.petclinic.service.AppointmentService;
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

@Tag(name = "6. Appointments")
@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService service;

    @Operation(summary = "Owner books an appointment (status PENDING). Checks availability & double booking")
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse book(@Valid @RequestBody AppointmentRequest req) {
        return service.book(req);
    }

    @GetMapping("/my-appointments")
    @PreAuthorize("hasRole('OWNER')")
    public List<AppointmentResponse> mine() {
        return service.myAppointments();
    }

    @Operation(summary = "Appointments assigned to the logged-in vet")
    @GetMapping("/vet")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public List<AppointmentResponse> vet(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                         @RequestParam(required = false) AppointmentStatus status) {
        return service.vetAppointments(date, status);
    }

    @Operation(summary = "All appointments with filters (reception/admin)")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public List<AppointmentResponse> search(@RequestParam(required = false) AppointmentStatus status,
                                            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                            @RequestParam(required = false) Long vetId,
                                            @RequestParam(required = false) String q) {
        return service.search(status, date, vetId, q);
    }

    @Operation(summary = "Appointment detail with status history, medical record and invoice")
    @GetMapping("/{id}")
    public AppointmentDetailResponse get(@PathVariable Long id) {
        return service.detail(id);
    }

    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public AppointmentResponse confirm(@PathVariable Long id, @RequestBody(required = false) RemarksRequest body) {
        return service.confirm(id, body != null ? body.remarks() : null);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public AppointmentResponse reject(@PathVariable Long id, @Valid @RequestBody RemarksRequest body) {
        return service.reject(id, body.remarks());
    }

    @PutMapping("/{id}/check-in")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public AppointmentResponse checkIn(@PathVariable Long id) {
        return service.checkIn(id);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN','RECEPTIONIST')")
    public AppointmentResponse cancel(@PathVariable Long id, @RequestBody(required = false) RemarksRequest body) {
        return service.cancel(id, body != null ? body.remarks() : null);
    }

    @PutMapping("/{id}/reschedule")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN','RECEPTIONIST')")
    public AppointmentResponse reschedule(@PathVariable Long id, @Valid @RequestBody RescheduleRequest req) {
        return service.reschedule(id, req);
    }

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public AppointmentResponse complete(@PathVariable Long id) {
        return service.complete(id);
    }
}
