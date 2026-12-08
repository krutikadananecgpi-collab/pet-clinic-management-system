# 🐾 PawCare: Pet Clinic Appointment System

**Java Full Stack Industrial Project #19.** Developed by **Krutika Danane**.

A veterinary clinic management application where **pet owners** book appointments for their pets, **receptionists** confirm bookings, check owners in and bill visits, **veterinarians** record diagnoses, prescriptions and vaccinations, and **admins** manage doctors, fees, schedules, users and reports.

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router 6, Bootstrap 5, Bootstrap Icons, Recharts, Axios |
| Backend | Java 17+, Spring Boot 3.3, Spring Web, Spring Data JPA (Hibernate), Bean Validation |
| Security | Spring Security, JWT (jjwt 0.12), BCrypt password hashing, `@PreAuthorize` role checks |
| Database | MySQL 8 |
| Docs / Testing | Swagger UI (springdoc-openapi), Postman collection, JUnit 5 + Mockito |
| Extras | OpenPDF invoices, CSV report export, pet photo upload, in-app notifications, audit history |

---

## 1. Project structure

```
pet-clinic/
├── backend/                      Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/petclinic/
│       ├── config/               SecurityConfig, OpenApiConfig, WebConfig, DataSeeder (sample data)
│       ├── controller/           13 REST controllers (no business logic)
│       ├── service/              Business rules, transactions, PDF, reports
│       ├── repository/           Spring Data JPA repositories
│       ├── entity/               13 JPA entities (+ BaseEntity with timestamps)
│       ├── dto/request|response  Request/response DTOs (password hash never exposed)
│       ├── security/             JwtService, JwtAuthFilter, UserDetailsService, JSON 401/403
│       ├── exception/            Custom exceptions + GlobalExceptionHandler
│       ├── validation/           @ValidPhone, @ValidTimeRange custom validators
│       ├── enums/                Role, AppointmentStatus, PaymentStatus, PaymentMethod, PetGender
│       └── util/                 AppConstants, SecurityUtils, InvoiceNumberGenerator, CsvUtil
├── frontend/                     React app (Vite)
│   └── src/
│       ├── api/                  axios client (JWT interceptor) + API functions
│       ├── context/              AuthContext (login / logout / session)
│       ├── components/           Layout, DataTable, SlotPicker, modals, cards ...
│       └── pages/                public / owner / vet / reception / admin / common
├── database/schema.sql           MySQL DDL (13 tables, PK/FK/unique/check/indexes)
├── docs/                         API docs, ER diagram, test cases, Postman, presentation
└── docker-compose.yml            Optional MySQL container
```

---

## 2. Prerequisites

* **Java 17 or 21** (JDK). Check with `java -version`
* **Maven 3.8+** (or use your IDE's built-in Maven: IntelliJ / Eclipse / VS Code). Check with `mvn -v`
* **MySQL 8** running locally (or `docker compose up -d`)
* **Node.js 18+** and npm. Check with `node -v`

---

## 3. Database setup

1. Start MySQL. The default credentials used by the app are `root` / `root` on `localhost:3306`.
2. That's it: the database `pet_clinic_db` is **created automatically** (`createDatabaseIfNotExist=true`) and Hibernate creates the tables (`ddl-auto=update`).
3. *(Optional, for submission)* create the schema manually:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
4. If your MySQL password is different, either edit `backend/src/main/resources/application.properties` or set environment variables:
   ```bash
   # Windows PowerShell
   $env:DB_USERNAME="root"; $env:DB_PASSWORD="yourpassword"
   # macOS / Linux
   export DB_USERNAME=root DB_PASSWORD=yourpassword
   ```

**Sample data:** on the first start (empty `users` table) `DataSeeder` inserts **sample demo data**: 6 specializations, 3 vets with weekly schedules, 2 owners, 4 pets, appointments in every status, medical records, prescriptions, vaccinations and invoices. All names and records are fictional. To reset the demo, drop the database and restart the backend.

---

## 4. Run the backend

```bash
cd backend
mvn spring-boot:run
```

* API: `http://localhost:8080/api`
* **Swagger UI:** `http://localhost:8080/swagger-ui.html` (click **Authorize** and paste a JWT from `/api/auth/login`)
* Run unit tests: `mvn test`
* Build a jar: `mvn clean package` → `java -jar target/pet-clinic-backend-1.0.0.jar`

---

## 5. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The frontend calls `http://localhost:8080` by default. To change it, copy `.env.example` to `.env` and set `VITE_API_URL`.

---

## 6. Demo login credentials (sample data)

| Role | Email | Password |
|---|---|---|
| Pet Owner | `owner@petclinic.com` | `Owner@123` |
| Pet Owner 2 | `meera@petclinic.com` | `Owner@123` |
| Veterinarian | `dr.mehta@petclinic.com` | `Vet@123` |
| Veterinarian | `dr.kulkarni@petclinic.com` | `Vet@123` |
| Veterinarian | `dr.shaikh@petclinic.com` | `Vet@123` |
| Receptionist | `reception@petclinic.com` | `Reception@123` |
| Admin | `admin@petclinic.com` | `Admin@123` |

The login page has clickable demo cards that fill these in.

---

## 7. End-to-end workflow (what to demo)

1. **Owner** registers or logs in, then adds a pet (breed, age, gender, species).
2. Owner opens **Veterinarians**, picks a doctor and clicks **Book**.
3. Owner selects a date. The system loads **only free slots** from the doctor's schedule. Booked or past slots are disabled.
4. Owner submits. The server re-checks availability (row lock and slot check), and the appointment is created as **PENDING**.
5. **Receptionist** opens *Appointments* and clicks **Confirm** (or Reject with a reason). The owner and vet get notifications.
6. On the visit day the receptionist clicks **Check in** (optional step).
7. **Vet** opens *My Appointments* and clicks **Examine**, then records vitals, diagnosis, notes, a prescription (multiple medicines), vaccinations and an optional follow-up (which can auto-book a confirmed appointment). Everything is saved in **one transaction** and the appointment becomes **COMPLETED**.
8. **Receptionist** opens *Billing → Awaiting invoice*, then **Generate invoice** (extra charges, discount, 18% GST), then **Record payment** (Cash/UPI/Card).
9. **Owner** opens *Medical History / Prescriptions / Vaccinations / Payments* to see the diagnosis, follow-up date and invoice PDF.
10. **Admin** sees dashboard statistics, reports (billing and operations, with CSV export), and manages vets, fees, schedules and users.

---

## 8. Business rules implemented

* A vet cannot have two appointments in the same slot. The check covers PENDING, CONFIRMED, CHECKED_IN and COMPLETED appointments, and a **pessimistic row lock** on the vet blocks race conditions. Duplicate requests get **409 Conflict**.
* A pet cannot have two active appointments at the same time.
* Past dates, and already-passed times today, cannot be booked.
* Only **available** vets with active accounts can receive bookings, and only inside their weekly schedule slots.
* Appointment status follows a strict state machine (see `docs/ER_DIAGRAM.md`). Invalid transitions return **400**.
* Every status change is written to `appointment_status_history` (audit trail).
* A vet can record consultations only for appointments **assigned to them** that are CONFIRMED or CHECKED_IN. Only one record is allowed per appointment.
* Owners can only access **their own** pets, appointments, records and invoices. Any other request gets **403**.
* An invoice can only be generated for a COMPLETED appointment, with one invoice per appointment. The fee is copied at booking time, so later fee changes do not alter old bills.
* Rejection needs a reason. Check-in is only allowed on the appointment date. A pet with history cannot be deleted.
* Passwords are BCrypt-hashed, and responses use DTOs, so the password hash is never returned.

---

## 9. What is simulated

* **Payments:** there is no real payment gateway. The receptionist records the method and reference manually.
* **Notifications:** these are in-app only (bell icon). Email and SMS are not integrated.
* **File storage:** pet photos are saved in the local `backend/uploads/` folder.

---

## 10. Documentation

| File | Content |
|---|---|
| `docs/API_DOCUMENTATION.md` | All endpoints, roles, request/response examples, status codes |
| `docs/ER_DIAGRAM.md` | Mermaid ER diagram + status state diagram |
| `docs/TEST_CASES.md` | 20 documented test cases (manual + Postman + JUnit) |
| `docs/PetClinic.postman_collection.json` | 60 requests with auto token capture and test assertions |
| `docs/PROJECT_REPORT.md` | SRS, use cases, architecture, modules, future scope |
| `docs/PRESENTATION.md` | Slide-by-slide content + 5-minute demo script |
| `database/schema.sql` | MySQL schema export |

## 11. Push to GitHub

```bash
git init
git add .
git commit -m "Pet Clinic Appointment System - initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/pet-clinic-appointment-system.git
git push -u origin main
```
