package com.petclinic.config;

import com.petclinic.entity.*;
import com.petclinic.enums.*;
import com.petclinic.repository.*;
import com.petclinic.util.InvoiceNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.EnumSet;

/**
 * Inserts SAMPLE DEMO DATA on first start (only when the users table is empty).
 * All names, phone numbers and records below are fictional and for presentation only.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PetOwnerRepository ownerRepository;
    private final SpecializationRepository specializationRepository;
    private final VeterinarianRepository vetRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final PetRepository petRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final MedicalRecordRepository recordRepository;
    private final VaccinationRepository vaccinationRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder encoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already has data - skipping demo seed");
            return;
        }
        log.info("Seeding SAMPLE demo data ...");

        // ---------- staff ----------
        user("Anita Deshpande (Admin)", "admin@petclinic.com", "Admin@123", "9876500001", Role.ADMIN);
        user("Sneha Patil", "reception@petclinic.com", "Reception@123", "9876500002", Role.RECEPTIONIST);

        // ---------- specializations ----------
        Specialization general = spec("General Medicine", "Routine check-ups, fever, infections and general care");
        Specialization surgery = spec("Surgery", "Soft-tissue and orthopaedic surgery, sterilisation");
        Specialization derma = spec("Dermatology", "Skin, coat, allergy and ear problems");
        spec("Dentistry", "Dental cleaning, extractions and oral health");
        spec("Vaccination & Preventive Care", "Vaccines, deworming and nutrition counselling");
        spec("Exotic Pets", "Birds, rabbits, turtles and small mammals");

        // ---------- veterinarians ----------
        Veterinarian mehta = vet("Dr. Rohan Mehta", "dr.mehta@petclinic.com", "9876500011", general,
                "BVSc & AH, MVSc (Medicine)", 8, "500", "Calm, thorough general practitioner. Loves senior dogs.");
        Veterinarian kulkarni = vet("Dr. Priya Kulkarni", "dr.kulkarni@petclinic.com", "9876500012", surgery,
                "BVSc & AH, MVSc (Surgery)", 12, "800", "Senior surgeon with 1,500+ procedures.");
        Veterinarian shaikh = vet("Dr. Imran Shaikh", "dr.shaikh@petclinic.com", "9876500013", derma,
                "BVSc & AH, PG Dip. Dermatology", 5, "650", "Skin and allergy specialist for cats and dogs.");

        // ---------- owners & pets ----------
        PetOwner rahul = owner("Rahul Sharma", "owner@petclinic.com", "Owner@123", "9876500021", "Flat 12, Baner Road", "Pune");
        PetOwner meera = owner("Meera Joshi", "meera@petclinic.com", "Owner@123", "9876500022", "Kothrud", "Pune");

        Pet bruno = pet(rahul, "Bruno", "Dog", "Labrador Retriever", 3, PetGender.MALE, 28.5, "Golden", null);
        Pet misty = pet(rahul, "Misty", "Cat", "Persian", 2, PetGender.FEMALE, 4.2, "White", "Chicken protein");
        Pet coco = pet(meera, "Coco", "Dog", "Beagle", 5, PetGender.FEMALE, 11.0, "Tricolour", null);
        pet(meera, "Kiwi", "Bird", "Budgerigar", 1, PetGender.MALE, 0.1, "Green", null);

        // ---------- appointments (dates relative to today so the demo always looks fresh) ----------
        LocalDate past = previousWorkingDay(LocalDate.now().minusDays(7));
        LocalDate next = nextWorkingDay(LocalDate.now().plusDays(1));
        LocalDate later = nextWorkingDay(next.plusDays(2));

        // 1) Completed + record + prescription + vaccination + PAID invoice
        Appointment a1 = appt(bruno, mehta, past, LocalTime.of(10, 30), "Annual check-up and vaccination", AppointmentStatus.COMPLETED);
        MedicalRecord r1 = MedicalRecord.builder().appointment(a1).pet(bruno).veterinarian(mehta)
                .symptoms("Mild itching behind ears").diagnosis("Healthy; mild ear wax build-up")
                .treatmentNotes("Ear cleaned. Continue balanced diet and daily walks.")
                .weightKg(28.5).temperatureC(38.6).followUpDate(LocalDate.now().plusDays(20)).build();
        r1.addPrescription(Prescription.builder().medicineName("Otiflush Ear Cleaner").dosage("5 drops")
                .frequency("Twice a week").durationDays(14).instructions("Massage base of ear gently").build());
        recordRepository.save(r1);
        vaccinationRepository.save(Vaccination.builder().pet(bruno).veterinarian(mehta).appointment(a1)
                .vaccineName("Anti-Rabies").doseNumber(3).dateGiven(past).nextDueDate(past.plusYears(1))
                .batchNumber("RB-2026-118").notes("No reaction observed").build());
        vaccinationRepository.save(Vaccination.builder().pet(bruno).veterinarian(mehta)
                .vaccineName("DHPPi + L (9-in-1)").doseNumber(2).dateGiven(past.minusMonths(11))
                .nextDueDate(LocalDate.now().plusDays(10)).batchNumber("DH-2025-044").build());
        paymentRepository.save(payment(a1, "200", "Ear cleaning solution", true));

        // 2) Completed, invoice generated but UNPAID
        Appointment a2 = appt(misty, shaikh, past, LocalTime.of(11, 0), "Hair loss on back", AppointmentStatus.COMPLETED);
        MedicalRecord r2 = MedicalRecord.builder().appointment(a2).pet(misty).veterinarian(shaikh)
                .symptoms("Patchy hair loss, scratching").diagnosis("Flea allergy dermatitis")
                .treatmentNotes("Flea treatment applied. Wash bedding in hot water.").weightKg(4.2).temperatureC(38.9)
                .followUpDate(LocalDate.now().plusDays(14)).build();
        r2.addPrescription(Prescription.builder().medicineName("Selamectin spot-on").dosage("0.25 ml")
                .frequency("Once a month").durationDays(90).instructions("Apply between shoulder blades").build());
        r2.addPrescription(Prescription.builder().medicineName("Cetirizine").dosage("2.5 mg")
                .frequency("Once a day").durationDays(7).instructions("Give with food").build());
        recordRepository.save(r2);
        paymentRepository.save(payment(a2, "0", null, false));

        // 3) Completed, waiting for invoice (receptionist demo)
        Appointment a3 = appt(coco, kulkarni, past, LocalTime.of(12, 0), "Limping on left hind leg", AppointmentStatus.COMPLETED);
        MedicalRecord r3 = MedicalRecord.builder().appointment(a3).pet(coco).veterinarian(kulkarni)
                .symptoms("Limping for 3 days").diagnosis("Mild ligament sprain").treatmentNotes("Rest for 2 weeks, no jumping.")
                .weightKg(11.0).temperatureC(38.4).build();
        r3.addPrescription(Prescription.builder().medicineName("Meloxicam").dosage("1.5 mg").frequency("Once a day")
                .durationDays(5).instructions("After meals only").build());
        recordRepository.save(r3);

        // 4) Confirmed upcoming (vet demo) and 5) pending (receptionist demo)
        appt(misty, mehta, next, LocalTime.of(11, 30), "General wellness check", AppointmentStatus.CONFIRMED);
        appt(bruno, kulkarni, later, LocalTime.of(10, 0), "Consultation for neutering", AppointmentStatus.PENDING);
        appt(coco, mehta, next, LocalTime.of(12, 30), "Vomiting since yesterday", AppointmentStatus.PENDING);

        log.info("Demo data ready. Logins: admin@petclinic.com/Admin@123, reception@petclinic.com/Reception@123, "
                + "dr.mehta@petclinic.com/Vet@123, owner@petclinic.com/Owner@123");
    }

    // ---------------------------------------------------------------- helpers

    private User user(String name, String email, String pwd, String phone, Role role) {
        return userRepository.save(User.builder().fullName(name).email(email).password(encoder.encode(pwd))
                .phone(phone).role(role).build());
    }

    private Specialization spec(String name, String desc) {
        return specializationRepository.save(Specialization.builder().name(name).description(desc).build());
    }

    private Veterinarian vet(String name, String email, String phone, Specialization s, String qual, int exp, String fee, String bio) {
        User u = user(name, email, "Vet@123", phone, Role.VETERINARIAN);
        Veterinarian v = vetRepository.save(Veterinarian.builder().user(u).specialization(s).qualification(qual)
                .experienceYears(exp).consultationFee(new BigDecimal(fee)).bio(bio).available(true).build());
        for (DayOfWeek d : EnumSet.range(DayOfWeek.MONDAY, DayOfWeek.SATURDAY)) {
            scheduleRepository.save(DoctorSchedule.builder().veterinarian(v).dayOfWeek(d)
                    .startTime(LocalTime.of(10, 0)).endTime(LocalTime.of(13, 0)).slotMinutes(30).build());
            if (d != DayOfWeek.SATURDAY) {
                scheduleRepository.save(DoctorSchedule.builder().veterinarian(v).dayOfWeek(d)
                        .startTime(LocalTime.of(16, 0)).endTime(LocalTime.of(19, 0)).slotMinutes(30).build());
            }
        }
        return v;
    }

    private PetOwner owner(String name, String email, String pwd, String phone, String address, String city) {
        User u = user(name, email, pwd, phone, Role.OWNER);
        return ownerRepository.save(PetOwner.builder().user(u).address(address).city(city).emergencyContact("9876599999").build());
    }

    private Pet pet(PetOwner o, String name, String species, String breed, int age, PetGender g, double w, String color, String allergies) {
        return petRepository.save(Pet.builder().owner(o).name(name).species(species).breed(breed).age(age).gender(g)
                .weightKg(w).color(color).allergies(allergies).build());
    }

    private Appointment appt(Pet pet, Veterinarian vet, LocalDate date, LocalTime time, String reason, AppointmentStatus status) {
        Appointment a = appointmentRepository.save(Appointment.builder().pet(pet).veterinarian(vet).appointmentDate(date)
                .appointmentTime(time).reason(reason).status(status).fee(vet.getConsultationFee()).build());
        historyRepository.save(AppointmentStatusHistory.builder().appointment(a).toStatus(AppointmentStatus.PENDING)
                .changedBy("System (sample data)").note("Booked").build());
        if (status != AppointmentStatus.PENDING) {
            historyRepository.save(AppointmentStatusHistory.builder().appointment(a).fromStatus(AppointmentStatus.PENDING)
                    .toStatus(AppointmentStatus.CONFIRMED).changedBy("Sneha Patil").note("Confirmed by reception").build());
        }
        if (status == AppointmentStatus.COMPLETED) {
            historyRepository.save(AppointmentStatusHistory.builder().appointment(a).fromStatus(AppointmentStatus.CONFIRMED)
                    .toStatus(AppointmentStatus.COMPLETED).changedBy(vet.getUser().getFullName()).note("Consultation recorded").build());
        }
        return a;
    }

    private Payment payment(Appointment a, String extra, String desc, boolean paid) {
        BigDecimal fee = a.getFee();
        BigDecimal add = new BigDecimal(extra);
        BigDecimal sub = fee.add(add);
        BigDecimal tax = sub.multiply(new BigDecimal("0.18")).setScale(2, java.math.RoundingMode.HALF_UP);
        return Payment.builder().appointment(a).invoiceNumber(InvoiceNumberGenerator.forAppointment(a.getId()))
                .consultationFee(fee).additionalCharges(add).chargesDescription(desc).discount(BigDecimal.ZERO)
                .taxAmount(tax).totalAmount(sub.add(tax)).status(paid ? PaymentStatus.PAID : PaymentStatus.UNPAID)
                .method(paid ? PaymentMethod.UPI : null).transactionRef(paid ? "UPI-DEMO-0001" : null)
                .generatedBy("Sneha Patil").receivedBy(paid ? "Sneha Patil" : null).paidAt(paid ? LocalDateTime.now().minusDays(6) : null).build();
    }

    private static LocalDate nextWorkingDay(LocalDate d) {
        return d.getDayOfWeek() == DayOfWeek.SUNDAY ? d.plusDays(1) : d;
    }

    private static LocalDate previousWorkingDay(LocalDate d) {
        return d.getDayOfWeek() == DayOfWeek.SUNDAY ? d.minusDays(1) : d;
    }
}
