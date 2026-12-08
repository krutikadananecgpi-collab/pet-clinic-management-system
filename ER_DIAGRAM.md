# ER Diagram — Pet Clinic Appointment System

Paste the block below into https://mermaid.live (or view it on GitHub) to render the diagram, then export it as PNG for the report/PPT.

```mermaid
erDiagram
    USERS ||--o| PET_OWNERS : "is (role OWNER)"
    USERS ||--o| VETERINARIANS : "is (role VETERINARIAN)"
    USERS ||--o{ NOTIFICATIONS : receives
    SPECIALIZATIONS ||--o{ VETERINARIANS : groups
    VETERINARIANS ||--o{ DOCTOR_SCHEDULES : "works in"
    PET_OWNERS ||--o{ PETS : owns
    PETS ||--o{ APPOINTMENTS : "booked for"
    VETERINARIANS ||--o{ APPOINTMENTS : attends
    APPOINTMENTS ||--o{ APPOINTMENT_STATUS_HISTORY : "audit trail"
    APPOINTMENTS ||--o| MEDICAL_RECORDS : produces
    PETS ||--o{ MEDICAL_RECORDS : has
    VETERINARIANS ||--o{ MEDICAL_RECORDS : writes
    MEDICAL_RECORDS ||--o{ PRESCRIPTIONS : contains
    PETS ||--o{ VACCINATIONS : receives
    VETERINARIANS ||--o{ VACCINATIONS : administers
    APPOINTMENTS ||--o{ VACCINATIONS : "given during"
    APPOINTMENTS ||--o| PAYMENTS : "billed by"

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password "BCrypt hash"
        varchar phone
        varchar role "OWNER|VETERINARIAN|RECEPTIONIST|ADMIN"
        bit active
        datetime created_at
        datetime updated_at
    }
    PET_OWNERS {
        bigint id PK
        bigint user_id FK,UK
        varchar address
        varchar city
        varchar emergency_contact
    }
    SPECIALIZATIONS {
        bigint id PK
        varchar name UK
        varchar description
    }
    VETERINARIANS {
        bigint id PK
        bigint user_id FK,UK
        bigint specialization_id FK
        varchar qualification
        int experience_years
        decimal consultation_fee
        bit available
    }
    DOCTOR_SCHEDULES {
        bigint id PK
        bigint veterinarian_id FK
        varchar day_of_week
        time start_time
        time end_time
        int slot_minutes
    }
    PETS {
        bigint id PK
        bigint owner_id FK
        varchar name
        varchar species
        varchar breed
        int age
        varchar gender
        double weight_kg
        varchar allergies
        varchar photo_url
    }
    APPOINTMENTS {
        bigint id PK
        bigint pet_id FK
        bigint veterinarian_id FK
        date appointment_date
        time appointment_time
        varchar reason
        varchar status
        decimal fee
        bit is_follow_up
        datetime checked_in_at
    }
    APPOINTMENT_STATUS_HISTORY {
        bigint id PK
        bigint appointment_id FK
        varchar from_status
        varchar to_status
        varchar changed_by
        varchar note
    }
    MEDICAL_RECORDS {
        bigint id PK
        bigint appointment_id FK,UK
        bigint pet_id FK
        bigint veterinarian_id FK
        varchar symptoms
        varchar diagnosis
        varchar treatment_notes
        double temperature_c
        date follow_up_date
    }
    PRESCRIPTIONS {
        bigint id PK
        bigint medical_record_id FK
        varchar medicine_name
        varchar dosage
        varchar frequency
        int duration_days
    }
    VACCINATIONS {
        bigint id PK
        bigint pet_id FK
        bigint veterinarian_id FK
        bigint appointment_id FK
        varchar vaccine_name
        int dose_number
        date date_given
        date next_due_date
    }
    PAYMENTS {
        bigint id PK
        bigint appointment_id FK,UK
        varchar invoice_number UK
        decimal consultation_fee
        decimal additional_charges
        decimal discount
        decimal tax_amount
        decimal total_amount
        varchar status "UNPAID|PAID"
        varchar method
        datetime paid_at
    }
    NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        varchar title
        varchar message
        bit is_read
    }
```

## Relationship summary

| Relationship | Type | Why |
|---|---|---|
| users → pet_owners / veterinarians | 1 : 0..1 | Login data is common; role-specific profile kept separately (normalisation) |
| specializations → veterinarians | 1 : N | Many doctors per department |
| veterinarians → doctor_schedules | 1 : N | Several working blocks per week (e.g. Mon 10-13 and 16-19) |
| pet_owners → pets | 1 : N | An owner can register multiple pets |
| pets / veterinarians → appointments | 1 : N | Each appointment links one pet with one vet at one slot |
| appointments → medical_records | 1 : 0..1 | Exactly one consultation record per visit (unique FK) |
| medical_records → prescriptions | 1 : N | Several medicines per consultation |
| pets → vaccinations | 1 : N | Full vaccine history with next due date |
| appointments → payments | 1 : 0..1 | One invoice per completed visit (unique FK) |
| appointments → appointment_status_history | 1 : N | Audit of every status change |

## Appointment status workflow

```mermaid
stateDiagram-v2
    [*] --> PENDING : Owner books
    PENDING --> CONFIRMED : Receptionist confirms
    PENDING --> REJECTED : Receptionist rejects (reason)
    PENDING --> CANCELLED : Owner / staff cancels
    CONFIRMED --> CHECKED_IN : Receptionist check-in (same day)
    CONFIRMED --> COMPLETED : Vet saves consultation
    CONFIRMED --> CANCELLED
    CHECKED_IN --> COMPLETED : Vet saves consultation
    CHECKED_IN --> CANCELLED : Staff cancels
    COMPLETED --> [*] : Invoice generated -> payment recorded
    REJECTED --> [*]
    CANCELLED --> [*]
```
