package com.petclinic.dto.response;

import com.petclinic.entity.Payment;
import com.petclinic.enums.PaymentMethod;
import com.petclinic.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PaymentResponse(Long id, String invoiceNumber, Long appointmentId, LocalDate appointmentDate,
                              String petName, String ownerName, String ownerEmail, String vetName,
                              BigDecimal consultationFee, BigDecimal additionalCharges, String chargesDescription,
                              BigDecimal discount, BigDecimal taxAmount, BigDecimal totalAmount,
                              PaymentStatus status, PaymentMethod method, String transactionRef,
                              String generatedBy, String receivedBy, LocalDateTime createdAt, LocalDateTime paidAt) {

    public static PaymentResponse from(Payment p) {
        var a = p.getAppointment();
        var owner = a.getPet().getOwner().getUser();
        return new PaymentResponse(p.getId(), p.getInvoiceNumber(), a.getId(), a.getAppointmentDate(),
                a.getPet().getName(), owner.getFullName(), owner.getEmail(), a.getVeterinarian().getUser().getFullName(),
                p.getConsultationFee(), p.getAdditionalCharges(), p.getChargesDescription(), p.getDiscount(),
                p.getTaxAmount(), p.getTotalAmount(), p.getStatus(), p.getMethod(), p.getTransactionRef(),
                p.getGeneratedBy(), p.getReceivedBy(), p.getCreatedAt(), p.getPaidAt());
    }
}
