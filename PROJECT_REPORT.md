# Project Report: Pet Clinic Appointment System

**Project:** Java Full Stack Industrial Project #19
**Student:** Krutika Danane
**Stack:** React.js · Java Spring Boot · MySQL · Spring Security + JWT

---

## 1. Introduction
PawCare is a web-based veterinary clinic management system. It digitises the full journey of a clinic visit. A pet owner registers pets and books a doctor slot online. The receptionist confirms the booking and checks the owner in. The veterinarian records the diagnosis, prescription and vaccinations. The front desk then raises a GST invoice and records the payment. Owners can view the complete medical history of their pets at any time.

## 2. Problem statement
Many small and mid-size veterinary clinics still run on phone calls, paper registers and handwritten prescriptions. This leads to:
* double-booked doctors and long waiting times,
* lost or illegible medical history, with no record of previous diagnoses or allergies,
* missed vaccination boosters because next-due dates are not tracked,
* manual billing errors and no view of daily revenue,
* no single place where the owner can see a pet's records.

## 3. Proposed solution
A role-based web application with a React front end and a secured Spring Boot REST API on MySQL:
* online booking that shows **only free slots** from each doctor's weekly schedule and enforces **no double booking** on the server,
* a receptionist workflow: confirm or reject, check in, invoice, payment,
* an electronic consultation record with multiple prescriptions, vaccinations and follow-up scheduling, saved in one transaction,
* automatic invoice calculation (fee + extra charges − discount + 18% GST) with a PDF download,
* dashboards and reports (billing and operations, with CSV export) for management.

## 4. Objectives
1. Provide secure registration and login with JWT and four role-based dashboards.
2. Allow owners to manage multiple pets and book appointments by live availability.
3. Implement a valid appointment state machine with an audit history.
4. Maintain complete medical, prescription and vaccination records per pet.
5. Generate invoices and track payment status.
6. Give the admin statistics, billing and operational reports.

## 5. Software Requirements Specification (SRS)

### 5.1 User roles
| Role | Responsibilities |
|---|---|
| Pet Owner | Register, manage profile, add pets, browse vets, book, cancel or reschedule, view records, prescriptions, vaccinations and payments |
| Veterinarian | View assigned appointments and pet history, record consultations, prescribe, vaccinate, schedule follow-ups |
| Receptionist | View requests, confirm or reject, check in, reschedule, manage doctor schedules, generate invoices, record payments |
| Admin | Manage users, vets, specializations, fees, schedules, appointments and pet records; view payments and reports |

### 5.2 Functional requirements
| ID | Requirement |
|---|---|
| FR-01 | The system shall allow a pet owner to self-register and log in. |
| FR-02 | The system shall authenticate users with JWT and authorise them by role. |
| FR-03 | An owner shall add, edit and view multiple pets (name, species, breed, age, gender, weight, allergies, photo). |
| FR-04 | The system shall list veterinarians with specialization, fee and schedule. |
| FR-05 | The system shall show the available slots of a vet for a date and prevent double booking. |
| FR-06 | Receptionists shall confirm, reject (with reason), check in, cancel and reschedule appointments. |
| FR-07 | A vet shall record symptoms, diagnosis, notes, vitals, prescriptions, vaccinations and a follow-up. |
| FR-08 | The system shall generate an invoice for a completed appointment and record payment. |
| FR-09 | Owners shall view their pets' medical history, prescriptions, vaccinations, follow-up dates and invoices. |
| FR-10 | The admin shall manage vets, fees, specializations, schedules and users. |
| FR-11 | The system shall provide role-specific dashboards and billing and operational reports with CSV export. |
| FR-12 | The system shall send in-app notifications on important events. |

### 5.3 Non-functional requirements
* **Security:** BCrypt password hashing, stateless JWT, `@PreAuthorize` checks, ownership checks in the services, no password in any response.
* **Reliability:** `@Transactional` services, a pessimistic lock on the vet row while booking, DB constraints (PK, FK, UNIQUE, CHECK).
* **Usability:** responsive UI (sidebar collapses on mobile), inline validation, toast messages.
* **Maintainability:** layered architecture (controller → service → repository), DTOs, global exception handling.
* **Documentation:** Swagger / OpenAPI and a Postman collection.

## 6. Use-case diagram

```mermaid
flowchart LR
    Owner([Pet Owner])
    Vet([Veterinarian])
    Rec([Receptionist])
    Admin([Admin])

    subgraph PawCare System
      UC1(Register / Login)
      UC2(Manage pets)
      UC3(Browse vets)
      UC4(Book / cancel / reschedule appointment)
      UC5(View medical history, prescriptions, vaccinations)
      UC6(View invoices & download PDF)
      UC7(View assigned appointments)
      UC8(Record consultation & prescription)
      UC9(Record vaccination / schedule follow-up)
      UC10(Confirm / reject / check-in)
      UC11(Generate invoice & record payment)
      UC12(Manage doctor schedules)
      UC13(Manage vets, fees, specializations)
      UC14(Manage users)
      UC15(Reports & analytics)
    end

    Owner --- UC1 & UC2 & UC3 & UC4 & UC5 & UC6
    Vet --- UC1 & UC7 & UC8 & UC9
    Rec --- UC1 & UC10 & UC11 & UC12 & UC15
    Admin --- UC1 & UC13 & UC14 & UC12 & UC15 & UC10
```

## 7. System architecture

```mermaid
flowchart LR
    subgraph Client
      B[Browser - React SPA<br/>React Router · Axios · Bootstrap]
    end
    subgraph Server [Spring Boot :8080]
      F[JwtAuthFilter] --> C[Controllers<br/>REST + @PreAuthorize]
      C --> S[Services<br/>business rules · @Transactional]
      S --> R[Repositories<br/>Spring Data JPA]
      S --> P[InvoicePdfService<br/>OpenPDF]
      EH[GlobalExceptionHandler]
    end
    DB[(MySQL 8<br/>pet_clinic_db)]
    B -- "HTTPS JSON + Bearer JWT" --> F
    R -- Hibernate --> DB
    S -. uploads .-> FS[(uploads/ folder)]
```

**Request flow example (book appointment):** React `BookAppointment` → `POST /api/appointments` → `JwtAuthFilter` validates the token → `AppointmentController` (`@PreAuthorize("hasRole('OWNER')")`) → `AppointmentService.book()` (ownership check → lock vet row → `validateSlot` → save → audit history → notifications) → `AppointmentRepository` → MySQL → `AppointmentResponse` DTO → JSON.

## 8. Database design
13 normalised tables (11 required plus `appointment_status_history` for auditing and `notifications`). Every table has a `BIGINT AUTO_INCREMENT` primary key and `created_at` / `updated_at` timestamps. See `docs/ER_DIAGRAM.md` and `database/schema.sql`.

Key design decisions:
* `users` holds credentials for every role. `pet_owners` and `veterinarians` hold role-specific data in a 1-1 relationship with a UNIQUE FK.
* `appointments.fee` is copied from the vet at booking time, so historical invoices stay correct.
* `medical_records.appointment_id` and `payments.appointment_id` are **UNIQUE**, so there is at most one record and one invoice per visit.
* Indexes on `(veterinarian_id, appointment_date, appointment_time)` make the double-booking check fast.
* CHECK constraints on status values, age range, fee ≥ 0, `start_time < end_time` and duration.

## 9. Module explanation
| Module | Backend classes | Frontend pages |
|---|---|---|
| Authentication & authorisation | `AuthController/Service`, `JwtService`, `JwtAuthFilter`, `SecurityConfig` | Landing, Login, Register, `ProtectedRoute` |
| Pet management | `PetController/Service` | My Pets, Add Pet, Pet Profile |
| Veterinarian management | `VeterinarianController/Service`, `SpecializationService` | Vet Directory, Manage Vets, Specializations, Schedules |
| Appointment management | `AppointmentController/Service` (state machine, slot validation) | Book Appointment, My Appointments, Appointment Management, Appointment Detail |
| Medical records | `MedicalRecordService`, `PrescriptionService`, `VaccinationService` | Consultation, Medical History, Prescriptions, Vaccinations, Vaccine Reminders |
| Billing & payments | `PaymentService`, `InvoicePdfService` | Billing & Payments, My Payments |
| Dashboard & analytics | `DashboardService`, `ReportService` | 4 dashboards, Reports & Analytics |
| Administration | `UserAdminService` | Users |
| Cross-cutting | `NotificationService`, `GlobalExceptionHandler`, validators | Notification bell, toasts, Profile & Settings |

## 10. Testing
See `docs/TEST_CASES.md`: 23 test cases covering registration, login, invalid login, JWT, pets, booking, duplicate slot prevention, confirmation, medical records, prescriptions, vaccinations, invoices, unauthorised access and reports. Testing is done with JUnit 5 + Mockito unit tests, the Postman collection runner and manual UI testing.

## 11. Screenshots (to capture)
Landing · Login · Register · Owner dashboard · My Pets · Add Pet · Vet Directory · Book Appointment (slot grid) · My Appointments · Receptionist dashboard · Appointment Management · Vet dashboard · Consultation form · Pet medical history · Billing (invoice modal) · Invoice PDF · Admin dashboard (charts) · Reports · Swagger UI · Postman runner results.

## 12. Limitations
* Payments are recorded manually. There is no real payment gateway.
* Notifications are in-app only. Email and SMS are not integrated.
* A single clinic branch is supported.

## 13. Future scope
* Razorpay / Stripe online payment and refunds.
* Email, SMS and WhatsApp reminders for appointments and vaccine boosters (scheduled job).
* Video tele-consultation.
* Inventory and pharmacy module, with medicines deducted on prescription.
* Multi-branch clinics with branch-wise reports.
* Lab reports and X-ray image uploads attached to medical records.
* Mobile app (React Native) using the same REST API.
* Docker deployment with CI/CD (GitHub Actions) to a cloud VM.

## 14. Conclusion
The Pet Clinic Appointment System delivers a working end-to-end business workflow: registration, pet profile, slot booking with conflict prevention, reception confirmation, consultation with prescription and vaccination, invoicing with payment, and owner access to records. It uses a clean layered Spring Boot architecture, JWT role-based security, a normalised MySQL schema and a responsive React interface, which meets the handbook requirements for an industry-oriented full stack MVP.
