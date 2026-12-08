# API Documentation: Pet Clinic Appointment System

* **Base URL:** `http://localhost:8080/api`
* **Interactive docs:** `http://localhost:8080/swagger-ui.html` (OpenAPI JSON at `/v3/api-docs`)
* **Auth:** `Authorization: Bearer <JWT>`. Get the token from `POST /api/auth/login`. It is valid for 24 hours.
* **Formats:** dates are `yyyy-MM-dd`, times are `HH:mm` or `HH:mm:ss`, and money is a decimal in INR.

Roles: **OWNER**, **VETERINARIAN** (VET), **RECEPTIONIST** (REC), **ADMIN**. "Any" means any logged-in user. Owners are further restricted to their own data inside the services.

## Error format

```json
{
  "timestamp": "2026-11-30T11:20:31.123",
  "status": 409,
  "error": "Conflict",
  "message": "This slot is already booked. Please choose another time",
  "path": "/api/appointments",
  "fieldErrors": { "diagnosis": "Diagnosis is required" }
}
```

| Code | Meaning in this API |
|---|---|
| 200 / 201 / 204 | OK / created / deleted |
| 400 | Validation failed, business rule broken, or invalid status change |
| 401 | Missing or invalid token, wrong credentials, or deactivated account |
| 403 | Role not allowed, or the record belongs to someone else |
| 404 | Record not found |
| 409 | Double booking, duplicate email, invoice or record, or a constraint violation |

---

## 1. Authentication: `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a pet owner and get a JWT |
| POST | `/auth/login` | Public | Login (any role) and get a JWT |
| GET | `/auth/me` | Any | Current user |

```http
POST /api/auth/login
{ "email": "owner@petclinic.com", "password": "Owner@123" }

200 OK
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "user": { "id": 6, "fullName": "Rahul Sharma", "email": "owner@petclinic.com",
            "phone": "9876500021", "role": "OWNER", "active": true, "createdAt": "..." }
}
```

## 2. Profile: `/api/profile`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/profile` | Any | User and owner profile |
| PUT | `/profile` | Any | Update name, phone, address, city and emergency contact |
| PUT | `/profile/password` | Any | Change password (`currentPassword`, `newPassword`) |

## 3. Pets: `/api/pets`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/pets` | OWNER | **Add pet** |
| GET | `/pets/my-pets` | OWNER | **Owner's pets** |
| GET | `/pets?q=` | ADMIN, REC, VET | All pets, searchable |
| GET | `/pets/{id}` | Any* | Pet profile |
| GET | `/pets/{id}/history` | Any* | Pet, appointments, medical records and vaccinations |
| PUT | `/pets/{id}` | OWNER*, ADMIN | Update pet |
| POST | `/pets/{id}/photo` | OWNER*, ADMIN | Multipart `file` (JPG, PNG or WEBP, max 2 MB) |
| DELETE | `/pets/{id}` | OWNER*, ADMIN | Delete. Blocked if the pet has appointment history |

\* Owners only for their own pets.

```json
POST /api/pets
{ "name": "Bruno", "species": "Dog", "breed": "Labrador Retriever", "age": 3,
  "gender": "MALE", "weightKg": 28.5, "color": "Golden", "allergies": null }
```

## 4. Veterinarians and schedules: `/api/veterinarians`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/veterinarians?specializationId=&q=&includeUnavailable=` | Public | **Vet directory** with schedules |
| GET | `/veterinarians/{id}` | Public | Vet profile |
| GET | `/veterinarians/{id}/slots?date=2026-12-02` | Public | Slots: `[{ "time": "10:00:00", "available": true }]` |
| GET | `/veterinarians/me` | VET | Own profile |
| POST | `/veterinarians` | ADMIN | Register a vet. Creates the login and a default Mon–Sat 10:00–14:00 schedule |
| PUT | `/veterinarians/{id}` | ADMIN | Update profile, **consultation fee** and availability |
| GET | `/veterinarians/{id}/schedules` | Any | Weekly blocks |
| PUT | `/veterinarians/{id}/schedules` | ADMIN, REC | Replace the weekly schedule (rejects overlaps) |

```json
PUT /api/veterinarians/1/schedules
[ { "dayOfWeek": "MONDAY", "startTime": "10:00", "endTime": "13:00", "slotMinutes": 30 },
  { "dayOfWeek": "MONDAY", "startTime": "16:00", "endTime": "19:00", "slotMinutes": 30 } ]
```

## 5. Specializations: `/api/specializations`

| Method | Endpoint | Access |
|---|---|---|
| GET | `/specializations` | Public |
| POST / PUT `/{id}` / DELETE `/{id}` | `/specializations` | ADMIN (delete blocked while vets are assigned) |

## 6. Appointments: `/api/appointments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/appointments` | OWNER | **Book.** Creates a PENDING appointment after the availability checks |
| GET | `/appointments/my-appointments` | OWNER | **Owner's appointments** |
| GET | `/appointments/vet?date=&status=` | VET | Appointments assigned to the logged-in vet |
| GET | `/appointments?status=&date=&vetId=&q=` | ADMIN, REC | Search and filter |
| GET | `/appointments/{id}` | Any* | **Detail** with status history, medical record and invoice |
| PUT | `/appointments/{id}/confirm` | ADMIN, REC | PENDING → CONFIRMED |
| PUT | `/appointments/{id}/reject` | ADMIN, REC | PENDING → REJECTED (`remarks` required) |
| PUT | `/appointments/{id}/check-in` | ADMIN, REC | CONFIRMED → CHECKED_IN (on the appointment date only) |
| PUT | `/appointments/{id}/cancel` | OWNER*, ADMIN, REC | → CANCELLED |
| PUT | `/appointments/{id}/reschedule` | OWNER*, ADMIN, REC | New date and time (an owner's change of a confirmed visit goes back to PENDING) |
| PUT | `/appointments/{id}/complete` | VET* | → COMPLETED (only once a medical record exists) |

```json
POST /api/appointments
{ "petId": 1, "veterinarianId": 1, "appointmentDate": "2026-12-02",
  "appointmentTime": "10:30", "reason": "Annual vaccination" }
```

Booking validation order: vet available → date not in the past → time not already passed today → time is a valid schedule slot → **slot not taken (409)** → pet not double-booked (409).

## 7. Medical records: `/api/medical-records`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/medical-records` | VET (assigned vet only) | **Save consultation**, prescriptions, vaccinations and follow-up in one transaction. Completes the appointment |
| GET | `/medical-records/my-records` | OWNER | All records for the owner's pets |
| GET | `/medical-records/vet` | VET | Records written by the vet |
| GET | `/medical-records/pet/{petId}` | Any* | Records of one pet |
| GET | `/medical-records/appointment/{id}` | Any* | Record of one appointment |
| GET | `/medical-records/{id}` | Any* | One record |

```json
POST /api/medical-records
{
  "appointmentId": 4,
  "symptoms": "Mild cough",
  "diagnosis": "Kennel cough (mild)",
  "treatmentNotes": "Steam inhalation, rest",
  "weightKg": 15.2, "temperatureC": 38.9,
  "followUpDate": "2026-12-14", "followUpTime": "11:00",
  "prescriptions": [
    { "medicineName": "Doxycycline", "dosage": "100 mg", "frequency": "Twice a day", "durationDays": 7, "instructions": "After food" }
  ],
  "vaccinations": [
    { "vaccineName": "Bordetella", "doseNumber": 1, "dateGiven": "2026-11-30", "nextDueDate": "2027-11-30", "batchNumber": "KC-001" }
  ]
}
```
If `followUpTime` is present, a **CONFIRMED** follow-up appointment is booked automatically after the same slot checks.

## 8. Prescriptions: `/api/prescriptions`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/prescriptions` | VET (record author) | **Add a medicine** to an existing record (`medicalRecordId`, ...) |
| GET | `/prescriptions/my-prescriptions` | OWNER | All of the owner's prescriptions |
| GET | `/prescriptions/pet/{petId}` | Any* | Prescriptions of a pet |
| DELETE | `/prescriptions/{id}` | VET (author) | Remove a prescription |

## 9. Vaccinations: `/api/vaccinations`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/vaccinations` | VET, ADMIN | **Record a dose** (`petId`, optional `appointmentId`, ...) |
| GET | `/vaccinations/my-vaccinations` | OWNER | The owner's records |
| GET | `/vaccinations/pet/{petId}` | Any* | A pet's records |
| GET | `/vaccinations/due?days=30` | ADMIN, REC, VET | Overdue doses and those due within N days |

## 10. Billing and payments: `/api/payments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/payments?status=&q=` | ADMIN, REC | **All invoices and payments** |
| GET | `/payments/pending-billing` | ADMIN, REC | Completed appointments without an invoice |
| POST | `/payments/invoice` | ADMIN, REC | Generate an invoice: fee + extra − discount, plus 18% GST |
| PUT | `/payments/{id}/pay` | ADMIN, REC | Record payment (`method`: CASH, CARD, UPI or NET_BANKING) |
| GET | `/payments/my-payments` | OWNER | The owner's payment history |
| GET | `/payments/{id}` | OWNER*, ADMIN, REC | One invoice |
| GET | `/payments/{id}/pdf` | OWNER*, ADMIN, REC | Invoice PDF download |

## 11. Dashboard and reports

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard` | Any | Role-specific statistics (owners, pets, today's and pending appointments, completed consultations, available vets, revenue ...) |
| GET | `/reports/billing?from=&to=` | ADMIN, REC | Totals, revenue by vet and by method, daily revenue, invoices |
| GET | `/reports/billing/csv?from=&to=` | ADMIN, REC | CSV export |
| GET | `/reports/operations?from=&to=` | ADMIN | Appointments by status, vet, species and day, plus the completion rate |

## 12. Users (admin): `/api/users`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users?role=&q=` | List users |
| POST | `/users/staff` | Create a RECEPTIONIST or ADMIN account |
| PUT | `/users/{id}/toggle-active` | Activate or deactivate an account (not your own) |

## 13. Notifications: `/api/notifications`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | Latest 30 |
| GET | `/notifications/unread-count` | `{ "count": 3 }` |
| PUT | `/notifications/{id}/read` | Mark one as read |
| PUT | `/notifications/read-all` | Mark all as read |

**Total: about 70 endpoints across 13 controllers.**
