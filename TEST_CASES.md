# Test Cases: Pet Clinic Appointment System

**How they are executed**
* **Postman:** import `docs/PetClinic.postman_collection.json` and run the whole collection with the Collection Runner. Each request has an assertion.
* **JUnit:** `cd backend && mvn test` runs `AppointmentServiceTest` (9 unit tests for the booking rules, using Mockito with no DB).
* **Manual UI:** follow the steps in the frontend.

Fill in the **Actual result / Status** columns while you run them, and attach screenshots in the report.

| ID | Module | Test case | Steps / input | Expected result | Covered by | Actual result | Status |
|---|---|---|---|---|---|---|---|
| TC-01 | Registration | Register a new owner | POST `/auth/register` with a valid name, email, phone (10-digit) and password (≥6) | 201, JWT returned, role OWNER, welcome notification | Postman, UI | | |
| TC-02 | Login | Valid login | `owner@petclinic.com` / `Owner@123` | 200 with token. UI redirects to `/owner` | Postman, UI | | |
| TC-03 | Login | Invalid login | Correct email, wrong password | 401 "Invalid email or password". No token | Postman, UI | | |
| TC-04 | JWT | Access without a token | GET `/pets/my-pets` with no header | 401 JSON error | Postman | | |
| TC-05 | Pets | Add a pet | POST `/pets` with name, species, breed, age, gender | 201, pet linked to the logged-in owner | Postman, UI | | |
| TC-06 | Pets | Validation | POST `/pets` with an empty name and age −1 | 400 with `fieldErrors.name` and `fieldErrors.age` | Postman | | |
| TC-07 | Booking | Book a free slot | POST `/appointments` with a slot from `/slots` | 201, status PENDING, fee = vet fee | Postman, JUnit `bookSuccess`, UI | | |
| TC-08 | Booking | **Duplicate slot prevention** | Book the same vet, date and time again | 409 "This slot is already booked" | Postman, JUnit `duplicateSlotRejected` | | |
| TC-09 | Booking | Past date | `appointmentDate` = 2020-01-01 | 400 "Past dates cannot be booked" | Postman, JUnit `pastDateRejected` | | |
| TC-10 | Booking | Unavailable vet | Admin sets vet Available = No, then the owner books | 400 "not accepting appointments" | JUnit `unavailableVetRejected`, UI | | |
| TC-11 | Booking | Outside the schedule | Time 22:00 | 400 "does not work at this time" | JUnit `outsideScheduleRejected` | | |
| TC-12 | Confirmation | Receptionist confirms | PUT `/appointments/{id}/confirm` as REC | 200, CONFIRMED, history row, owner and vet notified | Postman, JUnit `confirmPending`, UI | | |
| TC-13 | Workflow | Invalid transition | Confirm a COMPLETED appointment | 400 "Invalid status change: COMPLETED -> CONFIRMED" | JUnit `invalidTransition` | | |
| TC-14 | Medical record | Vet records a consultation | POST `/medical-records` as the assigned vet | 201, appointment COMPLETED, receptionists notified | Postman, UI | | |
| TC-15 | Medical record | Another vet's appointment | Log in as Dr. Kulkarni and record for Dr. Mehta's appointment | 403 | UI or Postman with another vet's token | | |
| TC-16 | Prescription | Create a prescription | Medicines in the consultation form, or POST `/prescriptions` | 201, visible to the owner in *Prescriptions* | Postman, UI | | |
| TC-17 | Vaccination | Create a vaccination record | POST `/vaccinations` with a next due date | 201, shown in the owner's vaccination list and reminders | Postman, UI | | |
| TC-18 | Billing | Generate invoice | POST `/payments/invoice` for a COMPLETED appointment (extra ₹300, discount ₹50) | 201, tax = 18% of (fee+300−50), status UNPAID. A second request gets 409 | Postman, UI | | |
| TC-19 | Billing | Record payment and PDF | PUT `/payments/{id}/pay` with UPI, then GET `/pdf` | Status PAID, paidAt set, PDF downloads | Postman, UI | | |
| TC-20 | Security | **Unauthorized access** | The owner calls GET `/pets` (staff list) or GET `/reports/operations` as REC | 403 JSON error | Postman | | |
| TC-21 | Security | Owner isolation | Owner A opens `/pets/{id}` of Owner B's pet (log in as `meera@petclinic.com` and open Bruno) | 403 "You can only access your own pets" | UI / Postman | | |
| TC-22 | Security | Password never exposed | Inspect any `/auth/me` or `/users` response | No `password` field | Postman | | |
| TC-23 | Reports | Billing report | GET `/reports/billing?from=..&to=..` and the CSV | Totals match the invoices in range. CSV downloads | Postman, UI | | |

## JUnit results (sample output of `mvn test`)

```
[INFO] Tests run: 9, Failures: 0, Errors: 0, Skipped: 0 -- in com.petclinic.service.AppointmentServiceTest
```
*(Paste your actual console output or a screenshot here.)*
