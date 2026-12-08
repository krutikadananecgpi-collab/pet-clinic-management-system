package com.petclinic.controller;

import com.petclinic.dto.response.BillingReportResponse;
import com.petclinic.service.DashboardService;
import com.petclinic.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;

@Tag(name = "11. Dashboard & Reports")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReportController {

    private final DashboardService dashboardService;
    private final ReportService reportService;

    @Operation(summary = "Role-specific dashboard statistics")
    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return dashboardService.stats();
    }

    @Operation(summary = "Billing report for a date range")
    @GetMapping("/reports/billing")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public BillingReportResponse billing(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                         @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.billing(from, to);
    }

    @Operation(summary = "Billing report as CSV download")
    @GetMapping("/reports/billing/csv")
    @PreAuthorize("hasAnyRole('ADMIN','RECEPTIONIST')")
    public ResponseEntity<byte[]> billingCsv(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                             @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        byte[] body = reportService.billingCsv(from, to).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=billing-" + from + "-to-" + to + ".csv")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(body);
    }

    @Operation(summary = "Operational report: appointments by status, vet, species and day")
    @GetMapping("/reports/operations")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> operations(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.operations(from, to);
    }
}
