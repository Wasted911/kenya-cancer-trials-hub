# Technical Architecture Design Document

## Cancer Medical Matching System (CMMS)

| Field | Value |
|---|---|
| **Document ID** | CMMS-ARCH-001 |
| **Version** | 1.0 |
| **Date** | 2026-08-03 |
| **Status** | Draft — Pending Review |
| **Classification** | Confidential — Internal Use Only |

---

## 1. Introduction

### 1.1 Purpose

This document defines the complete technical architecture for the Cancer Medical Matching System (CMMS). It covers system decomposition, data architecture, integration patterns, deployment topology, and security architecture.

### 1.2 Architectural Principles

| Principle | Rationale |
|---|---|
| **Cloud-native microservices** | Independent scaling, deployment, and fault isolation |
| **API-first design** | Enables web, mobile, and third-party integrations from a single backend |
| **Security by design** | HIPAA/GDPR compliance embedded into every layer |
| **Event-driven where appropriate** | Async processing for genomic pipelines and matching jobs |
| **Observability built-in** | Structured logging, metrics, and tracing from day one |

---

## 2. High-Level Architecture

```
┌───────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                            │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  ┌──────────────┐ │
│  │ Patient Portal│  │  Clinician   │  │  Admin   │  │  Mobile App  │ │
│  │  (React.js)   │  │  Dashboard   │  │ Console  │  │(React Native)│ │
│  │              │  │  (React.js)   │  │(React.js)│  │ iOS/Android  │ │
│  └──────┬───────┘  └──────┬───────┘  └────┬─────┘  └──────┬───────┘ │
└─────────┼─────────────────┼───────────────┼────────────────┼─────────┘
          │                 │               │                │
          └─────────────────┼───────────────┘                │
                            ▼                                ▼
┌───────────────────────────────────────────────────────────────────────┐
│                         API GATEWAY LAYER                            │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                     Kong / AWS API Gateway                      │ │
│  │  • Authentication (JWT validation)                              │ │
│  │  • Rate limiting (per user, per role)                           │ │
│  │  • Request routing (path-based)                                 │ │
│  │  • API versioning (/api/v1, /api/v2)                           │ │
│  │  • TLS 1.3 termination                                         │ │
│  │  • CORS policy enforcement                                     │ │
│  └─────────────────────────────────┬───────────────────────────────┘ │
└────────────────────────────────────┼─────────────────────────────────┘
                                     │
                                     ▼
┌───────────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                            │
│                                                                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────────┐ │
│  │   Auth     │  │  Patient   │  │  Matching  │  │   Clinical     │ │
│  │  Service   │  │  Service   │  │  Engine    │  │ Trial Service  │ │
│  │ (Node.js)  │  │ (Node.js)  │  │ (Python)   │  │  (Node.js)     │ │
│  └────────────┘  └────────────┘  └────────────┘  └────────────────┘ │
│                                                                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────────┐ │
│  │ Genomics   │  │ Messaging  │  │Notification│  │  Analytics     │ │
│  │ Pipeline   │  │  Service   │  │  Service   │  │  Service       │ │
│  │ (Python)   │  │ (Node.js)  │  │ (Node.js)  │  │  (Node.js)     │ │
│  └────────────┘  └────────────┘  └────────────┘  └────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌───────────────────────────────────────────────────────────────────────┐
│                        AI / ML LAYER                                 │
│                                                                       │
│  ┌───────────────────┐  ┌──────────────────┐  ┌───────────────────┐ │
│  │  Patient Profile  │  │ Treatment Ranking│  │  NLP Symptom     │ │
│  │  Embeddings       │  │ Model            │  │  Extraction      │ │
│  │  (NVIDIA NV-Embed)│  │ (NVIDIA Nemotron)│  │  (NVIDIA LLM)   │ │
│  └───────────────────┘  └──────────────────┘  └───────────────────┘ │
│                                                                       │
│  ┌───────────────────┐  ┌──────────────────┐                        │
│  │  Eligibility      │  │ Variant          │                        │
│  │  Screener (LLM)   │  │ Annotation       │                        │
│  │                   │  │ (BioNeMo)         │                        │
│  └───────────────────┘  └──────────────────┘                        │
└───────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌───────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                                   │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────┐  ┌─────────────────┐ │
│  │  PostgreSQL  │  │   MongoDB    │  │Redis │  │  S3 / Cloud     │ │
│  │  (Primary)   │  │  (Genomics)  │  │(Cache│  │  Storage        │ │
│  │              │  │              │  │ +MQ) │  │  (Files/DICOM)  │ │
│  └──────────────┘  └──────────────┘  └──────┘  └─────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 3. Service Decomposition

### 3.1 Service Registry

| Service | Technology | Port | Responsibilities |
|---|---|---|---|
| **api-gateway** | Kong / AWS API GW | 443 | Auth, routing, rate limiting, TLS |
| **auth-service** | Node.js (Express) | 3010 | Registration, login, MFA, JWT, RBAC, SSO |
| **patient-service** | Node.js (Express) | 3020 | Patient profiles, intake forms, journey tracking |
| **matching-engine** | Python (FastAPI) | 8010 | Multi-factor matching, scoring, ranking |
| **trial-service** | Node.js (Express) | 3001 | Trial CRUD, sync, search, filtering |
| **genomics-pipeline** | Python (FastAPI) | 8020 | VCF parsing, variant annotation, biomarker extraction |
| **messaging-service** | Node.js (Express) | 3030 | Secure messages, WebSocket, attachments |
| **notification-service** | Node.js (Express) | 3040 | Email, SMS (Twilio), push (FCM/APNs) |
| **analytics-service** | Node.js (Express) | 3050 | Dashboards, reports, KPI aggregation |
| **admin-service** | Node.js (Express) | 3060 | User mgmt, facility mgmt, audit logs |
| **ehr-adapter** | Node.js (Express) | 3070 | FHIR R4 client, Epic/Cerner connectors |

### 3.2 Service Communication

```
┌──────────────┐                 ┌──────────────┐
│   Frontend   │───── REST ─────▶│  API Gateway │
└──────────────┘                 └──────┬───────┘
                                        │
                                        ▼
                            ┌──── REST (sync) ────┐
                            │                     │
                    ┌───────▼───────┐     ┌───────▼───────┐
                    │ trial-service │     │patient-service│
                    └───────┬───────┘     └───────┬───────┘
                            │                     │
                            │    Redis Pub/Sub    │
                            │    (async events)   │
                            ▼                     ▼
                    ┌───────────────┐     ┌───────────────┐
                    │matching-engine│     │  notification │
                    └───────────────┘     └───────────────┘
```

**Synchronous:** REST (JSON over HTTPS) for client-facing API calls
**Asynchronous:** Redis Pub/Sub for inter-service events (e.g., "patient profile updated" → triggers re-matching)

---

## 4. Data Architecture

### 4.1 Database Strategy

| Database | Purpose | Data Stored |
|---|---|---|
| **PostgreSQL 15** | Primary relational store | Patients, oncologists, trials, conditions, locations, matches, audit logs, sync logs |
| **MongoDB 7** | Document store for unstructured/genomic data | Raw genomic results (JSONB), VCF annotations, file metadata |
| **Redis 7** | Caching + message queue | API response cache, session store, Pub/Sub events |
| **S3 / Cloud Storage** | Object storage | Uploaded files (DICOM, PDFs, VCF), genomic raw data, backups |

### 4.2 PostgreSQL Schema — Extended

Building on the existing data model (`docs/data-model.md`), the following tables are added:

#### Patients

```sql
CREATE TABLE patients (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id),
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  date_of_birth DATE,
  sex           TEXT CHECK (sex IN ('MALE', 'FEMALE', 'OTHER')),
  phone         TEXT,
  county        TEXT,
  city          TEXT,
  latitude      NUMERIC,
  longitude     NUMERIC,
  cancer_type   TEXT,                    -- ICD-O-3 topography code
  cancer_subtype TEXT,
  cancer_stage  TEXT,                    -- AJCC TNM (e.g., 'IIIB')
  biomarkers    JSONB DEFAULT '{}',     -- { "HER2": "+", "EGFR": "mutant", ... }
  comorbidities TEXT[],                 -- Charlson Comorbidity Index items
  intake_status TEXT DEFAULT 'DRAFT',   -- DRAFT, COMPLETE, ARCHIVED
  intake_completed_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_patients_cancer ON patients (cancer_type, cancer_stage);
CREATE INDEX idx_patients_location ON patients USING gist (
  ll_to_earth(latitude, longitude)
);
```

#### Oncologists

```sql
CREATE TABLE oncologists (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER REFERENCES users(id),
  npi             TEXT UNIQUE,              -- National Provider Identifier
  name            TEXT NOT NULL,
  specialisation  TEXT[],                   -- ['breast_cancer', 'lung_cancer']
  sub_specialisation TEXT[],
  facility_id     INTEGER REFERENCES facilities(id),
  years_experience INTEGER,
  accepting_patients BOOLEAN DEFAULT true,
  latitude        NUMERIC,
  longitude       NUMERIC,
  profile_embedding VECTOR(1024),           -- NVIDIA NV-Embed vector
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

#### Matches

```sql
CREATE TABLE matches (
  id              SERIAL PRIMARY KEY,
  patient_id      INTEGER NOT NULL REFERENCES patients(id),
  oncologist_id   INTEGER REFERENCES oncologists(id),
  trial_nct_id    TEXT REFERENCES trials(nct_id),
  match_type      TEXT NOT NULL,          -- 'ONCOLOGIST', 'TRIAL', 'PROTOCOL'
  score           NUMERIC NOT NULL,       -- 0.00–1.00 confidence
  rank            INTEGER NOT NULL,
  rationale       TEXT,                   -- AI-generated explanation
  status          TEXT DEFAULT 'PENDING', -- PENDING, ACCEPTED, DECLINED, EXPIRED
  clinician_override BOOLEAN DEFAULT false,
  override_reason TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at     TIMESTAMPTZ
);

CREATE INDEX idx_matches_patient ON matches (patient_id, match_type, rank);
```

#### Users & Auth

```sql
CREATE TABLE users (
  id              SERIAL PRIMARY KEY,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN (
    'PATIENT', 'ONCOLOGIST', 'NURSE', 'ADMIN', 'RESEARCHER', 'SYSADMIN'
  )),
  mfa_secret      TEXT,
  mfa_enabled     BOOLEAN DEFAULT false,
  email_verified  BOOLEAN DEFAULT false,
  locked_until    TIMESTAMPTZ,
  failed_attempts INTEGER DEFAULT 0,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sessions (
  id           TEXT PRIMARY KEY,         -- UUID token
  user_id      INTEGER NOT NULL REFERENCES users(id),
  role         TEXT NOT NULL,
  ip_address   INET,
  user_agent   TEXT,
  expires_at   TIMESTAMPTZ NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

#### Facilities

```sql
CREATE TABLE facilities (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  type          TEXT,                   -- 'HOSPITAL', 'CLINIC', 'RESEARCH_CENTER'
  county        TEXT,
  city          TEXT,
  latitude      NUMERIC,
  longitude     NUMERIC,
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

#### Messages

```sql
CREATE TABLE messages (
  id            SERIAL PRIMARY KEY,
  thread_id     TEXT NOT NULL,            -- Groups conversation
  sender_id     INTEGER NOT NULL REFERENCES users(id),
  recipient_id  INTEGER NOT NULL REFERENCES users(id),
  body          TEXT NOT NULL,
  attachment_url TEXT,
  read_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_thread ON messages (thread_id, created_at);
```

#### Audit Log

```sql
CREATE TABLE audit_log (
  id            BIGSERIAL PRIMARY KEY,
  user_id       INTEGER REFERENCES users(id),
  action        TEXT NOT NULL,          -- 'VIEW_PHI', 'UPDATE_PROFILE', 'EXPORT_DATA'
  resource_type TEXT,                   -- 'patient', 'match', 'trial'
  resource_id   TEXT,
  ip_address    INET,
  details       JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Partitioned by month for performance
CREATE INDEX idx_audit_user ON audit_log (user_id, created_at);
CREATE INDEX idx_audit_resource ON audit_log (resource_type, resource_id);
```

### 4.3 Entity-Relationship Diagram — Full System

```
┌──────────┐       ┌────────────┐       ┌─────────────┐
│  users   │──1:1──│  patients   │──1:N──│   matches   │
│          │       │             │       │             │
│          │       │ cancer_type │       │ oncologist→ │
│          │       │ stage       │       │ trial→      │
│          │       │ biomarkers  │       │ score       │
│          │       │ location    │       │ rationale   │
└──────┬───┘       └─────────────┘       └─────────────┘
       │                                        │
       │           ┌─────────────┐              │
       ├──1:1──────│ oncologists │──────────────┘
       │           │             │
       │           │ specialise  │       ┌─────────────┐
       │           │ facility→   │──N:1──│ facilities  │
       │           └─────────────┘       └─────────────┘
       │
       │           ┌─────────────┐
       ├──1:N──────│  messages   │
       │           └─────────────┘
       │
       │           ┌─────────────┐
       └──1:N──────│  audit_log  │
                   └─────────────┘

┌──────────┐       ┌─────────────┐       ┌─────────────┐
│  trials  │──1:N──│ conditions  │       │  sponsors   │
│          │──1:N──│             │       │             │
│          │──1:N──└─────────────┘       └─────────────┘
│          │                                    │
│          │──1:N──┌─────────────┐              │
│          │       │  locations  │              │
└──────────┘       └─────────────┘       ┌──────┘
                                         │
                   ┌─────────────┐       │
                   │  sync_log   │───────┘
                   └─────────────┘
```

---

## 5. API Architecture

### 5.1 API Design Standards

- **Protocol:** REST over HTTPS (TLS 1.3)
- **Format:** JSON with `application/json` content type
- **Versioning:** URI path (`/api/v1/...`)
- **Authentication:** JWT Bearer token in `Authorization` header
- **Pagination:** Cursor-based for large datasets; offset-based for admin views
- **Errors:** RFC 7807 Problem Details format

### 5.2 Endpoint Map

| Method | Endpoint | Service | Auth | Description |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | auth | Public | User registration |
| POST | `/api/v1/auth/login` | auth | Public | Login → JWT |
| POST | `/api/v1/auth/mfa/verify` | auth | JWT | MFA verification |
| POST | `/api/v1/auth/refresh` | auth | Refresh token | Token refresh |
| GET | `/api/v1/patients/me` | patient | JWT (Patient) | Get own profile |
| PUT | `/api/v1/patients/me` | patient | JWT (Patient) | Update intake profile |
| POST | `/api/v1/patients/me/documents` | patient | JWT (Patient) | Upload document |
| GET | `/api/v1/patients/me/matches` | patient | JWT (Patient) | Get matched oncologists/trials |
| GET | `/api/v1/patients/me/journey` | patient | JWT (Patient) | Get journey status |
| GET | `/api/v1/clinician/queue` | patient | JWT (Oncologist) | Get patient queue |
| PUT | `/api/v1/clinician/matches/:id` | matching | JWT (Oncologist) | Accept/override match |
| POST | `/api/v1/matching/trigger` | matching | Internal | Trigger matching for patient |
| GET | `/api/v1/trials` | trial | JWT | List/search trials |
| GET | `/api/v1/trials/:nctId` | trial | JWT | Get trial detail |
| POST | `/api/v1/trials/:nctId/prescreen` | trial | JWT (Patient) | Submit pre-screening |
| GET | `/api/v1/analytics/dashboard` | analytics | JWT (Admin) | Dashboard KPIs |
| GET | `/api/v1/analytics/conditions` | analytics | JWT | Condition breakdown |
| GET | `/api/v1/analytics/phases` | analytics | JWT | Phase breakdown |
| POST | `/api/v1/sync/trigger` | trial | Admin key | Manual sync |
| GET | `/api/v1/sync/status` | trial | Admin key | Sync status |
| GET | `/api/v1/locations` | trial | JWT | Get trial locations |
| POST | `/api/v1/messages` | messaging | JWT | Send message |
| GET | `/api/v1/messages/threads` | messaging | JWT | List conversations |
| POST | `/api/v1/genomics/upload` | genomics | JWT (Patient) | Upload VCF |
| GET | `/api/v1/genomics/results` | genomics | JWT (Patient) | Get annotation results |
| POST | `/api/v1/export/excel` | analytics | JWT | Export data |
| GET | `/api/v1/admin/users` | admin | JWT (Admin) | List users |
| PUT | `/api/v1/admin/users/:id/role` | admin | JWT (Admin) | Update user role |
| GET | `/api/v1/admin/audit-log` | admin | JWT (SysAdmin) | Query audit log |

### 5.3 EHR / FHIR Integration

```
┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│ Epic / Cerner│◄───▶│  ehr-adapter   │◄───▶│  CMMS Core   │
│   FHIR R4    │     │                │     │  Services    │
│   Server     │     │ • Patient read │     │              │
│              │     │ • Condition    │     │              │
│              │     │ • Observation  │     │              │
│              │     │ • MedRequest   │     │              │
└──────────────┘     └────────────────┘     └──────────────┘
```

**Supported FHIR Resources:**

| FHIR Resource | Direction | CMMS Mapping |
|---|---|---|
| Patient | Read | `patients` table (demographics) |
| Condition | Read | `patients.cancer_type`, `patients.comorbidities` |
| Observation | Read | `patients.biomarkers` (lab results) |
| MedicationRequest | Read | Treatment history context |
| DiagnosticReport | Read | Pathology reports |

---

## 6. AI/ML Architecture

### 6.1 NVIDIA NIM Integration

```
┌─────────────────────────────────────────────────┐
│              NVIDIA API Layer                    │
│                                                   │
│  integrate.api.nvidia.com/v1                     │
│  ┌─────────────┐  ┌──────────────┐              │
│  │ LLM Chat    │  │  Embeddings  │              │
│  │ (Llama 3.1) │  │ (NV-Embed)   │              │
│  └──────┬──────┘  └──────┬───────┘              │
│         │                │                       │
│  health.api.nvidia.com/v1                        │
│  ┌─────────────┐  ┌──────────────┐              │
│  │  BioNeMo    │  │   VISTA-3D   │              │
│  │ (DNABERT,   │  │  (Imaging)   │              │
│  │  ESM-2)     │  │              │              │
│  └─────────────┘  └──────────────┘              │
└─────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────┐
│              CMMS AI Services                    │
│                                                   │
│  ┌─────────────────┐  ┌──────────────────────┐  │
│  │ Matching Engine  │  │ Eligibility Screener │  │
│  │                  │  │                      │  │
│  │ 1. Embed patient │  │ 1. Parse criteria    │  │
│  │ 2. Embed doctors │  │    (LLM)             │  │
│  │ 3. Cosine rank   │  │ 2. Compare to profile│  │
│  │ 4. LLM rationale │  │ 3. Return JSON       │  │
│  └─────────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### 6.2 Matching Algorithm

```
Input: Patient Profile P
Output: Ranked list of (Oncologist, Score, Rationale)

1. EMBED(P) → patient_vector  [NVIDIA NV-Embed]
2. FOR EACH oncologist O in database:
     a. score_specialty = match(P.cancer_type, O.specialisation)     [0–0.30]
     b. score_stage     = match(P.cancer_stage, O.stage_experience)  [0–0.20]
     c. score_biomarker = match(P.biomarkers, O.biomarker_expertise) [0–0.20]
     d. score_proximity = 1 - (distance(P, O) / max_radius)         [0–0.15]
     e. score_semantic  = cosine(patient_vector, O.profile_embedding)[0–0.15]
     f. total_score     = weighted_sum(a, b, c, d, e)
3. RANK by total_score DESC → top 5
4. FOR EACH top match:
     rationale = LLM_EXPLAIN(P, O, score_breakdown)  [NVIDIA LLM]
5. RETURN ranked matches with rationale
```

---

## 7. Security Architecture

### 7.1 Authentication Flow

```
┌────────┐    ┌─────────┐    ┌───────────┐    ┌──────────┐
│ Client │───▶│  Login  │───▶│  Verify   │───▶│  Issue   │
│        │    │ (email/ │    │  MFA      │    │  JWT +   │
│        │    │  pass)  │    │  (TOTP)   │    │  Refresh │
└────────┘    └─────────┘    └───────────┘    └──────────┘
                                                    │
                                              ┌─────▼─────┐
                                              │  Access   │
                                              │  Token    │
                                              │  (15 min) │
                                              │  +        │
                                              │  Refresh  │
                                              │  Token    │
                                              │  (7 days) │
                                              └───────────┘
```

### 7.2 RBAC Permission Matrix

| Resource | Patient | Oncologist | Nurse | Admin | Researcher | SysAdmin |
|---|---|---|---|---|---|---|
| Own profile | RW | RW | RW | RW | RW | RW |
| Other patient profiles | — | R (assigned) | R (assigned) | R | — | R |
| Matching results | R (own) | RW (assigned) | R | R | — | R |
| Clinical trials | R | R | R | R | R | R |
| Genomic data | RW (own) | R (assigned) | — | — | R (anon) | R |
| Messages | RW (own) | RW (own) | RW (own) | R | — | R |
| Analytics | — | R (own) | R (own) | RW | R | RW |
| User management | — | — | — | RW | — | RW |
| Audit logs | — | — | — | R | — | RW |
| System config | — | — | — | — | — | RW |

*R = Read, W = Write, RW = Read+Write, — = No access*

### 7.3 Data Encryption

| Layer | Method | Details |
|---|---|---|
| In transit | TLS 1.3 | All HTTP + WebSocket connections |
| At rest (database) | AES-256 | PostgreSQL TDE or cloud-managed encryption |
| At rest (files) | AES-256 | S3 server-side encryption (SSE-S3 or SSE-KMS) |
| PHI fields | Application-level | Sensitive fields (SSN, genomic data) encrypted before storage |
| Backups | AES-256 | Encrypted backups with separate key management |

### 7.4 Audit Logging

Every PHI access event generates an immutable audit record:

```json
{
  "timestamp": "2026-08-03T10:21:00Z",
  "user_id": 42,
  "action": "VIEW_PHI",
  "resource_type": "patient",
  "resource_id": "123",
  "ip_address": "203.0.113.50",
  "user_agent": "Mozilla/5.0...",
  "details": {
    "fields_accessed": ["name", "cancer_type", "biomarkers"]
  }
}
```

Audit logs are:
- Immutable (append-only table, no UPDATE/DELETE)
- Retained for 6 years (HIPAA requirement)
- Partitioned by month for query performance
- Exported to cold storage (S3 Glacier) after 12 months

---

## 8. Deployment Architecture

### 8.1 Infrastructure Topology

```
┌─────────────────────────────────────────────────────────────┐
│                     AWS / Azure Cloud                        │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                Kubernetes Cluster (EKS/AKS)          │    │
│  │                                                       │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │    │
│  │  │auth-svc  │ │patient-  │ │trial-svc │ │matching│ │    │
│  │  │ ×2 pods  │ │svc ×2    │ │ ×2 pods  │ │ ×2     │ │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │    │
│  │                                                       │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │    │
│  │  │messaging │ │notificat.│ │analytics │ │genomics│ │    │
│  │  │ ×2 pods  │ │ ×2 pods  │ │ ×1 pod   │ │ ×1     │ │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌────────────┐  ┌────────────┐  ┌──────┐  ┌─────────────┐ │
│  │ PostgreSQL │  │  MongoDB   │  │Redis │  │     S3      │ │
│  │  (RDS/     │  │ (Atlas /   │  │(Elast│  │  (Object    │ │
│  │ Cloud SQL) │  │  CosmosDB) │  │iCache│  │   Storage)  │ │
│  │ Primary +  │  │            │  │)     │  │             │ │
│  │ Read       │  │            │  │      │  │             │ │
│  │ Replica    │  │            │  │      │  │             │ │
│  └────────────┘  └────────────┘  └──────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 CI/CD Pipeline

```
Developer Push → GitHub Actions → Lint → Test → Build Docker →
Push to ECR/ACR → Deploy to Staging (auto) → Smoke Tests →
Manual Approval → Deploy to Production (blue-green)
```

### 8.3 Monitoring Stack

| Tool | Purpose |
|---|---|
| **Prometheus + Grafana** | Metrics collection and dashboards |
| **Loki / ELK** | Log aggregation and search |
| **Jaeger** | Distributed tracing |
| **PagerDuty** | Alerting and on-call rotation |
| **AWS CloudWatch / Azure Monitor** | Cloud-native monitoring |

---

## 9. Technology Stack Summary

| Layer | Technology | Version | Justification |
|---|---|---|---|
| Frontend Web | React.js | 18.x | Component-based UI, large ecosystem |
| Frontend Mobile | React Native | 0.73+ | Code sharing with web, cross-platform |
| Styling | Tailwind CSS | 3.4+ | Rapid UI development, design system |
| State Management | Zustand | 4.x | Lightweight, minimal boilerplate |
| Animations | Framer Motion | 12.x | Declarative animations for React |
| Charts | Recharts | 2.x | React-native charting library |
| Maps | Leaflet | 1.9+ | Open-source, lightweight mapping |
| 3D Visualization | Three.js | Latest | Browser-based 3D tumor rendering |
| Backend (primary) | Node.js + Express | 20 LTS | Fast I/O, large ecosystem |
| Backend (ML/AI) | Python + FastAPI | 3.11+ | ML ecosystem, async performance |
| Database (primary) | PostgreSQL | 15+ | ACID, full-text search, JSONB |
| Database (documents) | MongoDB | 7+ | Flexible schema for genomic data |
| Cache / Queue | Redis | 7+ | Sub-ms latency, Pub/Sub |
| Object Storage | AWS S3 / Azure Blob | — | Scalable file storage |
| AI/ML | NVIDIA NIM APIs | — | LLM, embeddings, BioNeMo |
| Container Runtime | Docker | 24+ | Standardised packaging |
| Orchestration | Kubernetes | 1.28+ | Auto-scaling, self-healing |
| IaC | Terraform | 1.6+ | Declarative infrastructure |
| CI/CD | GitHub Actions | — | Integrated with repository |
| API Gateway | Kong / AWS API GW | — | Auth, rate limiting, routing |

---

## 10. Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Project Manager | _________________ | _________________ | ________ |
| Technical Lead | _________________ | _________________ | ________ |
| Security Officer | _________________ | _________________ | ________ |
| Lead Oncology Advisor | _________________ | _________________ | ________ |

---

*End of Document — CMMS-ARCH-001 v1.0*
