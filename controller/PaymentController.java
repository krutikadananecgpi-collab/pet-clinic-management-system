package com.petclinic.controller;

import com.petclinic.dto.request.InvoiceRequest;
import com.petclinic.dto.request.PaymentRecordRequest;
import com.petclinic.dto.response.AppointmentResponse;
import com.petclinic.dto.response.PaymentResponse;
import com.petclinic.enums.PaymentStatus;
import com.petclinic.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "10. Billing & Payments")
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService service;

    @Operation(summary = "All invoices/payments (reception/admin) with filters")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public List<PaymentResponse> all(@RequestParam(required = false) PaymentStatus status,
                                     @RequestParam(required = false) String q) {
        return service.all(status, q);
    }

    @Operation(summary = "Completed appointments waiting for an invoice")
    @GetMapping("/pending-billing")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public List<AppointmentResponse> pendingBilling() {
        return service.pendingBilling();
    }

    @Operation(summary = "Generate invoice for a completed appointment (adds GST)")
    @PostMapping("/invoice")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse invoice(@Valid @RequestBody InvoiceRequest req) {
        return service.generateInvoice(req);
    }

    @Operation(summary = "Record payment for an invoice (simulated - no gateway)")
    @PutMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public PaymentResponse pay(@PathVariable Long id, @Valid @RequestBody PaymentRecordRequest req) {
        return service.recordPayment(id, req);
    }

    @GetMapping("/my-payments")
    @PreAuthorize("hasRole('OWNER')")
    public List<PaymentResponse> mine() {
        return service.mine();
    }

    @GetMapping("/{id}")
    public PaymentResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @Operation(summary = "Download invoice as PDF")
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable Long id) {
        byte[] pdf = service.invoicePdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
