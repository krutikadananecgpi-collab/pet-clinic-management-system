# Presentation Content and 5-Minute Demo Script

Use the slide content below for the final PPT (about 14 slides). Each slide has a title, what to put on it, and what to say.

---

## Slide 1: Title
**PawCare: Pet Clinic Appointment System**
Java Full Stack Industrial Project #19 · Krutika Danane · React · Spring Boot · MySQL
> "Good morning. My project is PawCare, a full-stack veterinary clinic management system."

## Slide 2: Problem statement
* Phone and paper bookings lead to double-booked doctors and long waits
* Medical history and allergies get lost, and prescriptions are handwritten
* Vaccine boosters are missed, and there is no reminder system
* Manual billing errors, and no revenue visibility
> "Clinics still run on registers. Owners can't see their pet's history and doctors get double-booked."

## Slide 3: Proposed solution
One web platform with four role-based panels: **Owner, Veterinarian, Receptionist, Admin**. It covers online slot booking, digital consultations, vaccination tracking, invoicing and reports.

## Slide 4: Objectives
Secure JWT login · multiple pets per owner · live availability with no double booking · valid appointment workflow with audit trail · complete medical, prescription and vaccination records · GST invoice and payment tracking · dashboards and reports.

## Slide 5: Technology stack
| Frontend | Backend | Database | Tools |
|---|---|---|---|
| React 18, Vite, React Router, Bootstrap 5, Recharts, Axios | Java 17, Spring Boot 3.3, Spring Data JPA, Spring Security, JWT, Bean Validation, OpenPDF | MySQL 8 | Swagger, Postman, JUnit 5 + Mockito, Git/GitHub |

## Slide 6: System architecture
Insert the architecture diagram from `PROJECT_REPORT.md §7`.
> "React talks to a stateless REST API. Every request carries a JWT, which the filter validates before the controller runs. Controllers only route. All rules live in services, which are transactional, and repositories talk to MySQL through Hibernate."

## Slide 7: ER diagram
Insert the ER diagram from `ER_DIAGRAM.md` (export it from mermaid.live).
> "There are 13 normalised tables. `users` holds the credentials and `pet_owners` and `veterinarians` hold the profiles. Appointment links pet, vet and slot. Medical record and payment are one-to-one with appointment, which is enforced by unique keys."

## Slide 8: Database highlights
PK/FK on every table · UNIQUE (email, appointment → record, appointment → invoice, invoice no.) · CHECK constraints · indexes on vet + date + time · created/updated timestamps · fee snapshot at booking · status history audit table.

## Slide 9: Modules
Auth & roles · Pet management · Vet & schedule management · Appointments (state machine) · Medical records / prescriptions / vaccinations · Billing & payments · Dashboards & reports · Notifications.

## Slide 10: End-to-end workflow
`Owner registers → adds pet → picks vet & free slot → system checks availability → PENDING → Receptionist confirms → (check-in) → Vet examines → diagnosis + prescription + vaccine → COMPLETED → Receptionist invoices → payment recorded → Owner views records & follow-up`
Insert the state diagram from `ER_DIAGRAM.md`.

## Slide 11: Business rules
* No two appointments for the same vet in a slot. Checked server-side with a row lock, and duplicates get **409**.
* No past dates. Only available vets, and only inside their schedule.
* Only valid status transitions are allowed, and each one is audited.
* A vet can only record consultations for appointments assigned to them.
* Owners only see their own data (**403** otherwise).
* An invoice is only possible after COMPLETED, and only one per visit.

## Slide 12: Screenshots
Book Appointment slot grid · Receptionist appointment management · Vet consultation form · Owner medical history · Invoice PDF · Admin dashboard.

## Slide 13: Testing
23 documented test cases · 9 JUnit unit tests for the booking rules · 60-request Postman collection with assertions (show the runner screenshot with everything passing) · Swagger.

## Slide 14: Future scope and conclusion
Online payment gateway · SMS/WhatsApp reminders · tele-consultation · pharmacy inventory · multi-branch · mobile app · Docker + CI/CD.
> "PawCare delivers a complete clinic workflow, not just CRUD: real availability rules, a secure role model and a full medical and billing record. Thank you, and I'm happy to take questions."

---

# 5-minute live demo script

**Before the meeting:** start MySQL, the backend (`mvn spring-boot:run`) and the frontend (`npm run dev`). Open four browser windows or profiles, one per role, already on the login page. Keep Swagger open in a tab.

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Landing page | "This is PawCare. One platform for owners, vets, reception and admin. The data you'll see is sample demo data." |
| 0:20–1:00 | Login as **Owner** (`owner@petclinic.com`) → Dashboard → **My Pets** → **Add Pet** (e.g. "Tommy", Dog, Indie, 2 yrs, Male) | "The owner's dashboard shows upcoming visits, vaccine reminders and unpaid invoices. I can register multiple pets with breed, age and gender. The form is validated on both client and server." |
| 1:00–1:45 | **Veterinarians** → Book with Dr. Rohan Mehta → choose tomorrow → slot grid → pick a time → reason → **Request appointment** | "Slots come from the doctor's weekly schedule. Booked or past slots are disabled. When I submit, the server checks again, locks the doctor's row and creates the appointment as PENDING." |
| 1:45–2:00 | *(Optional)* In Postman, send the same booking again | "If two people try the same slot, the second gets HTTP 409 Conflict. Double booking is impossible." |
| 2:00–2:30 | Login as **Receptionist** → Dashboard → **Confirm** the new request | "Reception sees all requests. Confirming notifies the owner and the vet. Every change goes into an audit history." Open the appointment detail to show the timeline. |
| 2:30–3:30 | Login as **Vet** (`dr.mehta@petclinic.com`) → My Appointments → **Examine** → fill in vitals and diagnosis, add 1 medicine, add a vaccine with next due date, switch on follow-up → **Save** | "The vet sees the pet's allergies and previous visits beside the form. Diagnosis, prescription, vaccination and follow-up are saved in a single transaction, and the appointment becomes COMPLETED." |
| 3:30–4:10 | **Receptionist** → Billing → Awaiting invoice → **Generate invoice** (add ₹300 medicines) → **Record payment** (UPI) → download **PDF** | "The invoice adds 18% GST automatically. Payment is recorded at the desk, and the owner can download this PDF." |
| 4:10–4:35 | **Owner** → Medical History / Prescriptions / Vaccinations / Payments | "The owner now sees the diagnosis, the medicines, the vaccine with its next due date, the follow-up date and the paid invoice." |
| 4:35–5:00 | **Admin** → Dashboard charts → Reports (CSV) → Veterinarians (fee/availability toggle) | "The admin gets clinic-wide statistics, revenue by doctor and appointment analytics, and manages doctors, fees and users. That completes the end-to-end workflow. Thank you." |

### Likely viva questions and short answers
* **How is double booking prevented?** `AppointmentService.validateSlot` checks for any PENDING, CONFIRMED, CHECKED_IN or COMPLETED appointment for that vet, date and time. The vet row is locked with `PESSIMISTIC_WRITE` during booking, so two simultaneous requests are serialised.
* **How does JWT work here?** On login the server signs a token (HS256) containing the email and role. React stores it and sends it as a Bearer header. `JwtAuthFilter` validates it and sets the SecurityContext, and `@PreAuthorize` checks the role.
* **How do you stop an owner from seeing another owner's pet?** The role check alone is not enough, so `PetService.getAccessiblePet` compares the pet's owner with the logged-in user and throws a 403.
* **Why DTOs?** They keep entities internal, avoid exposing the password hash and avoid JSON recursion. They also let the API shape change without changing the DB.
* **Where is the transaction?** `MedicalRecordService.create` is `@Transactional`. If saving a vaccination fails, the record, prescriptions and status change all roll back.
* **Why copy the fee into the appointment?** If the admin changes a doctor's fee later, old invoices stay correct.
