# System Requirements Specification (SRS)

## Cancer Medical Matching System (CMMS)

| Field | Value |
|---|---|
| **Document ID** | CMMS-SRS-001 |
| **Version** | 1.0 |
| **Date** | 2026-08-03 |
| **Status** | Draft — Pending Review |
| **Classification** | Confidential — Internal Use Only |

---

## 1. Introduction

### 1.1 Purpose

This System Requirements Specification (SRS) defines the functional and non-functional requirements for the Cancer Medical Matching System (CMMS). It serves as the authoritative requirements reference for design, development, testing, and acceptance of the system.

### 1.2 Scope

CMMS is a healthcare intelligence platform that connects cancer patients with optimal oncologists, treatment protocols, clinical trials, and supportive care resources. The system uses AI-driven patient profiling, genomic data integration, and evidence-based matching algorithms.

### 1.3 Intended Audience

| Audience | Usage |
|---|---|
| Development Team | Implementation guidance |
| QA Engineers | Test case derivation |
| Project Manager | Progress tracking and scope control |
| Clinical Advisors | Validation of clinical workflows |
| Security/Compliance Officer | HIPAA/GDPR requirement verification |

### 1.4 Definitions & Acronyms

| Term | Definition |
|---|---|
| CMMS | Cancer Medical Matching System |
| EHR/EMR | Electronic Health Record / Electronic Medical Record |
| FHIR | Fast Healthcare Interoperability Resources (HL7 standard) |
| HIPAA | Health Insurance Portability and Accountability Act (USA) |
| PHI | Protected Health Information |
| VCF | Variant Call Format (genomics file standard) |
| NLP | Natural Language Processing |
| RBAC | Role-Based Access Control |
| MFA | Multi-Factor Authentication |
| CDS | Clinical Decision Support |
| NPI | National Provider Identifier |

### 1.5 References

| ID | Document |
|---|---|
| REF-001 | Cancer_Medical_Matching_System_Project_File.md (v1.0) |
| REF-002 | data-model.md |
| REF-003 | api-spec.yaml |
| REF-004 | HIPAA Security Rule (45 CFR Part 164) |
| REF-005 | GDPR Articles 5, 6, 9, 17, 20, 25, 35 |
| REF-006 | HL7 FHIR R4 Specification |
| REF-007 | FDA 21 CFR Part 11 |

---

## 2. Overall Description

### 2.1 Product Perspective

CMMS operates as a standalone cloud-native platform that integrates with external systems:

```
┌──────────────┐   ┌──────────────┐   ┌──────────────────┐
│  EHR Systems │   │ ClinicalTri- │   │ Genomics DBs     │
│ (Epic/Cerner)│   │  als.gov API │   │ (ClinVar/COSMIC/ │
│              │   │              │   │  OncoKB)          │
└──────┬───────┘   └──────┬───────┘   └────────┬─────────┘
       │                  │                     │
       └──────────────────┼─────────────────────┘
                          │
                  ┌───────▼───────┐
                  │     CMMS      │
                  │  Platform     │
                  └───────┬───────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
    ┌─────▼─────┐  ┌──────▼─────┐  ┌─────▼──────┐
    │  Patient   │  │ Clinician  │  │   Admin    │
    │  Portal    │  │ Dashboard  │  │  Console   │
    └───────────┘  └────────────┘  └────────────┘
```

### 2.2 User Classes

| User Class | Description | Access Level |
|---|---|---|
| **Patient** | Cancer patient seeking treatment matching | Own profile, matched results, trials, messaging |
| **Oncologist** | Specialist reviewing matched patients | Assigned patient queues, protocols, trial data |
| **Nurse / Care Coordinator** | Facilitates intake and follow-up | Patient intake forms, scheduling, messaging |
| **Hospital Administrator** | Manages facility configuration | Analytics, user management, facility settings |
| **Research Coordinator** | Manages clinical trial enrolment | Trial listings, screening results, enrolment data |
| **System Administrator** | Technical operations | Full system access, audit logs, configuration |

### 2.3 Operating Environment

| Component | Specification |
|---|---|
| **Server** | Cloud-native (AWS/Azure), containerised (Docker/Kubernetes) |
| **Backend** | Node.js (Express/FastAPI), Python (ML services) |
| **Frontend** | React.js (web), React Native (mobile) |
| **Database** | PostgreSQL (primary), MongoDB (genomics), Redis (cache) |
| **Browser Support** | Chrome 90+, Firefox 90+, Safari 15+, Edge 90+ |
| **Mobile** | iOS 15+, Android 12+ |

### 2.4 Constraints

- C-01: All PHI must comply with HIPAA Security Rule (45 CFR Part 164)
- C-02: EU patient data must comply with GDPR Articles 5, 6, 9
- C-03: System classified as Clinical Decision Support (CDS) — not standalone medical device
- C-04: Final clinical decisions must always remain with the licensed clinician
- C-05: Data residency: US patient data in US East, EU data in EU West

### 2.5 Assumptions & Dependencies

- A-01: ClinicalTrials.gov API v2 remains publicly accessible
- A-02: EHR vendors (Epic, Cerner) provide FHIR R4 sandbox access
- A-03: Genomic file uploads will be pre-processed by lab systems into standard VCF format
- A-04: Minimum 95% internet connectivity for target healthcare facilities
- A-05: Initial deployment targets Kenya-based facilities

---

## 3. Functional Requirements

### 3.1 Patient Intake Module

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-101 | System shall provide a structured oncology intake questionnaire | Must | Patient can complete form covering demographics, cancer type, stage, symptoms, medical history |
| FR-102 | System shall capture cancer type from ICD-10 oncology code list | Must | Dropdown includes all ICD-O-3 topography codes |
| FR-103 | System shall capture cancer stage (I, II, III, IV, substages) | Must | Staging follows AJCC 8th edition TNM classification |
| FR-104 | System shall capture known biomarkers and molecular test results | Should | Fields for HER2, ER/PR, EGFR, KRAS, BRAF, PD-L1, MSI status |
| FR-105 | System shall capture patient comorbidities from standardised list | Must | Checkbox list derived from Charlson Comorbidity Index |
| FR-106 | System shall capture patient geographic location (county/city) | Must | Geocoded coordinates stored for proximity matching |
| FR-107 | System shall allow patients to upload medical documents | Must | Accepts PDF, DICOM, JPEG, PNG; max 50 MB per file |
| FR-108 | System shall support save-and-resume for incomplete intake forms | Should | Partial forms persist for 30 days |

### 3.2 Intelligent Matching Engine

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-201 | System shall match patients to oncologists based on multi-factor scoring | Must | Factors: cancer type, sub-type, stage, biomarkers, comorbidities, proximity |
| FR-202 | System shall rank matched oncologists with confidence scores | Must | Top 5 matches displayed with percentage confidence |
| FR-203 | System shall provide explainable AI rationale for each match | Must | Human-readable explanation of why each match was recommended |
| FR-204 | System shall factor geographic proximity into matching | Must | Straight-line distance calculated; configurable max radius |
| FR-205 | System shall match patients to treatment protocols based on NCCN guidelines | Should | Protocol recommendations aligned to cancer type + stage |
| FR-206 | System shall re-rank matches when patient profile is updated | Must | Automatic re-matching triggered within 5 minutes of profile change |
| FR-207 | System shall support model retraining on anonymised outcome data | Should | Quarterly model refresh with fairness metrics evaluation |
| FR-208 | System shall complete matching within 30 seconds of submission | Must | p95 latency < 30 seconds for matching API endpoint |

### 3.3 Genomic & Biomarker Integration

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-301 | System shall accept VCF file uploads for genomic data | Must | Parses VCF v4.1+ files up to 500 MB |
| FR-302 | System shall accept BAM and FASTQ file formats | Should | Files queued for asynchronous processing |
| FR-303 | System shall annotate variants using ClinVar database | Must | Known pathogenic/benign classifications displayed |
| FR-304 | System shall annotate variants using COSMIC database | Must | Somatic mutation frequency data displayed |
| FR-305 | System shall annotate variants using OncoKB database | Should | Therapeutic actionability levels (1–4, R1–R2) displayed |
| FR-306 | System shall filter treatment options based on detected mutations | Must | Targeted therapy eligibility flagged (e.g., EGFR+ → erlotinib) |
| FR-307 | System shall display genomic findings in a patient-friendly summary | Should | Non-technical language with educational tooltips |

### 3.4 Clinical Trial Screener

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-401 | System shall sync active oncology trials from ClinicalTrials.gov | Must | Automated sync every 6 hours; Kenya-filtered by default |
| FR-402 | System shall screen patient eligibility against trial inclusion criteria | Must | NLP-parsed criteria compared to patient profile |
| FR-403 | System shall screen patient eligibility against trial exclusion criteria | Must | Automatic disqualification flagged with reason |
| FR-404 | System shall rank eligible trials by relevance to patient profile | Must | Semantic similarity scoring with top 10 display |
| FR-405 | System shall provide one-click pre-screening submission to trial coordinators | Should | Generates PDF summary; sends via email or secure message |
| FR-406 | System shall allow filtering trials by phase, status, condition, and location | Must | Multi-select filters with real-time result count |
| FR-407 | System shall provide full-text search across trial titles and summaries | Must | Weighted search: title (A), sponsor (B), summary (C) |
| FR-408 | System shall display trial locations on an interactive map | Should | Leaflet/Mapbox with clustered pins |

### 3.5 Patient Portal & Journey Tracking

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-501 | System shall display a visual journey tracker | Must | Steps: Intake → Matching → Consultation → Treatment |
| FR-502 | System shall allow patients to view their matched oncologists | Must | List view with profiles, specialities, and distance |
| FR-503 | System shall allow patients to view their eligible clinical trials | Must | Filtered and ranked trial list |
| FR-504 | System shall support secure document upload | Must | Encrypted at rest; virus-scanned on upload |
| FR-505 | System shall provide appointment scheduling | Should | Calendar integration; time-slot selection |
| FR-506 | System shall send notifications (SMS/email/push) | Must | Configurable per user; opt-in consent required |
| FR-507 | System shall allow patients to download their data (GDPR portability) | Must | Export as JSON or PDF within 30 days of request |

### 3.6 Clinician Dashboard

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-601 | System shall display a patient queue with AI-prioritised urgency scores | Must | Urgency scoring based on cancer stage, time-since-diagnosis, comorbidities |
| FR-602 | System shall provide side-by-side treatment protocol comparison | Should | 2–4 protocols compared on efficacy, side effects, cost |
| FR-603 | System shall link matched protocols to PubMed literature | Should | Top 3 PubMed citations per protocol |
| FR-604 | System shall display AI-generated treatment recommendation summaries | Should | 1-page summary generated per patient |
| FR-605 | System shall allow clinicians to accept or override AI recommendations | Must | Override logged with mandatory reason field |

### 3.7 Secure Messaging

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-701 | System shall provide secure messaging between patient and care team | Must | End-to-end encrypted; PHI-compliant |
| FR-702 | System shall support text messages with file attachments | Must | Max 10 MB per attachment |
| FR-703 | System shall provide message read receipts | Should | Timestamp of read displayed to sender |
| FR-704 | System shall notify recipients of new messages via push/email | Must | Configurable notification preference |

### 3.8 Admin Console

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-801 | System shall allow facility management (add/edit/deactivate) | Must | CRUD operations with audit logging |
| FR-802 | System shall allow user management with role assignment | Must | Assign/revoke Patient, Clinician, Admin, Coordinator roles |
| FR-803 | System shall display operational dashboards | Should | Active users, matches/day, trial enrolments, system health |
| FR-804 | System shall provide data export (CSV/Excel) for reporting | Must | Filterable date range, anonymisation option |
| FR-805 | System shall provide audit log viewer | Must | Search by user, action, resource, date range |

### 3.9 Data Sync & Integration

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-901 | System shall sync ClinicalTrials.gov data on a configurable cron schedule | Must | Default: every 6 hours; admin-adjustable |
| FR-902 | System shall provide manual sync trigger via admin API | Must | Protected by admin key authentication |
| FR-903 | System shall log all sync operations with detailed metrics | Must | Records: fetched, inserted, updated, skipped, errors, duration |
| FR-904 | System shall integrate with EHR systems via HL7 FHIR R4 | Should | Patient, Condition, Observation, MedicationRequest resources |
| FR-905 | System shall provide an API gateway for third-party integrations | Should | OAuth 2.0 authenticated; rate-limited; versioned |

### 3.10 Authentication & Authorisation

| Req ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-1001 | System shall support user registration with email verification | Must | Verification email within 60 seconds |
| FR-1002 | System shall support secure login with password | Must | bcrypt-hashed; minimum 12 characters |
| FR-1003 | System shall enforce Multi-Factor Authentication (MFA) | Must | TOTP (authenticator app) or SMS OTP |
| FR-1004 | System shall implement Role-Based Access Control (RBAC) | Must | 6 roles as defined in §2.2 |
| FR-1005 | System shall enforce session timeout after 15 minutes of inactivity | Must | Configurable per role; clinician default 30 min |
| FR-1006 | System shall lock accounts after 5 failed login attempts | Must | Unlock via email link or admin action |
| FR-1007 | System shall support Single Sign-On (SSO) via SAML 2.0 / OIDC | Should | Integration with hospital identity providers |

---

## 4. Non-Functional Requirements

### 4.1 Performance

| Req ID | Requirement | Target |
|---|---|---|
| NFR-101 | API response time (p95) | < 500 ms |
| NFR-102 | Matching engine response time (p95) | < 30 seconds |
| NFR-103 | Page load time (initial, 3G connection) | < 3 seconds |
| NFR-104 | Concurrent user support | 500 simultaneous users |
| NFR-105 | Database query response (p95) | < 200 ms |
| NFR-106 | File upload throughput | 10 MB/s minimum |

### 4.2 Availability & Reliability

| Req ID | Requirement | Target |
|---|---|---|
| NFR-201 | System uptime | ≥ 99.9% (< 9 hours downtime/year) |
| NFR-202 | Recovery Time Objective (RTO) | < 1 hour |
| NFR-203 | Recovery Point Objective (RPO) | < 15 minutes |
| NFR-204 | Automated failover | Active-passive with health-check promotion |
| NFR-205 | Backup frequency | Every 6 hours; daily full backup |

### 4.3 Security

| Req ID | Requirement | Target |
|---|---|---|
| NFR-301 | Encryption at rest | AES-256 |
| NFR-302 | Encryption in transit | TLS 1.3 |
| NFR-303 | Penetration testing frequency | Quarterly |
| NFR-304 | Vulnerability scanning | Weekly automated scans |
| NFR-305 | PHI access audit logging | 100% coverage; retained 6 years |
| NFR-306 | Zero critical security incidents | First 12 months post-launch |
| NFR-307 | SOC 2 Type II certification | Within 18 months of launch |

### 4.4 Scalability

| Req ID | Requirement | Target |
|---|---|---|
| NFR-401 | Horizontal scaling of API services | Auto-scale at 70% CPU threshold |
| NFR-402 | Database scaling | Read replicas for query distribution |
| NFR-403 | Patient record capacity | 100,000 active patient profiles |
| NFR-404 | Clinical trial capacity | 100,000+ trials |

### 4.5 Usability

| Req ID | Requirement | Target |
|---|---|---|
| NFR-501 | Mobile-responsive design | All pages render on 320px–2560px |
| NFR-502 | WCAG 2.1 Level AA compliance | All patient-facing pages |
| NFR-503 | Multi-language support | English (default), Swahili (Phase 1) |
| NFR-504 | Patient intake completion time | < 15 minutes |
| NFR-505 | System Usability Scale (SUS) score | ≥ 75 |

### 4.6 Data Quality

| Req ID | Requirement | Target |
|---|---|---|
| NFR-601 | ClinicalTrials.gov sync accuracy | 100% of fetched records parsed correctly |
| NFR-602 | Matching accuracy (clinician-validated) | ≥ 95% |
| NFR-603 | Data processing cost per patient match | < $0.50 |

---

## 5. Use Cases

### UC-001: Patient Completes Intake

| Field | Value |
|---|---|
| **Actor** | Patient |
| **Precondition** | Patient has a registered, verified account |
| **Trigger** | Patient navigates to "Start Matching" |
| **Main Flow** | 1. System displays structured oncology questionnaire<br>2. Patient enters demographics, cancer type, stage, biomarkers<br>3. Patient uploads pathology report (optional)<br>4. Patient enters geographic location<br>5. System validates and saves intake profile<br>6. System triggers matching engine |
| **Postcondition** | Patient profile created; matching job queued |
| **Alt Flow** | 4a. Patient saves partial form → resume within 30 days |

### UC-002: System Matches Patient to Oncologists

| Field | Value |
|---|---|
| **Actor** | System (automated) |
| **Precondition** | Patient intake profile is complete |
| **Trigger** | Profile saved or updated |
| **Main Flow** | 1. System loads patient profile (cancer type, stage, biomarkers, location)<br>2. System queries oncologist database with matching criteria<br>3. System calculates multi-factor match score for each candidate<br>4. System ranks top 5 oncologists by score<br>5. System generates explainable rationale per match<br>6. System notifies patient of available matches |
| **Postcondition** | Ranked match list available in patient portal |
| **Alt Flow** | 3a. No oncologists match → system widens search radius and notifies patient |

### UC-003: Patient Views Eligible Clinical Trials

| Field | Value |
|---|---|
| **Actor** | Patient |
| **Precondition** | Patient has completed intake; trials synced from ClinicalTrials.gov |
| **Trigger** | Patient navigates to "My Trials" |
| **Main Flow** | 1. System screens all active trials against patient's inclusion/exclusion criteria<br>2. System ranks eligible trials by relevance score<br>3. Patient views ranked list with eligibility status<br>4. Patient clicks a trial to view full details<br>5. Patient clicks "Pre-Screen" to submit interest to coordinator |
| **Postcondition** | Pre-screening form sent to trial coordinator |

### UC-004: Clinician Reviews Patient Queue

| Field | Value |
|---|---|
| **Actor** | Oncologist |
| **Precondition** | Oncologist is logged in; patients have been matched |
| **Trigger** | Oncologist opens Dashboard |
| **Main Flow** | 1. System displays patient queue sorted by AI urgency score<br>2. Oncologist selects a patient<br>3. System displays patient profile, match rationale, and recommended protocols<br>4. Oncologist reviews side-by-side protocol comparison<br>5. Oncologist accepts recommendation or overrides with reason<br>6. System logs decision and notifies patient |
| **Postcondition** | Treatment recommendation recorded; patient notified |

### UC-005: Admin Triggers Manual Data Sync

| Field | Value |
|---|---|
| **Actor** | System Administrator |
| **Precondition** | Admin is authenticated with valid admin key |
| **Trigger** | Admin calls POST /api/v1/sync/trigger |
| **Main Flow** | 1. System validates admin key<br>2. System fetches trials from ClinicalTrials.gov API<br>3. System upserts records into database<br>4. System logs sync metrics (fetched, inserted, errors, duration)<br>5. System returns sync summary |
| **Postcondition** | Database updated; sync_log entry created |

### UC-006: Patient Uploads Genomic Data

| Field | Value |
|---|---|
| **Actor** | Patient |
| **Precondition** | Patient has a registered account with completed intake |
| **Trigger** | Patient navigates to "Upload Genomic Data" |
| **Main Flow** | 1. Patient selects VCF file from local device<br>2. System validates file format and size (< 500 MB)<br>3. System encrypts and stores file<br>4. System queues file for variant annotation pipeline<br>5. Pipeline annotates variants against ClinVar, COSMIC, OncoKB<br>6. System updates patient profile with genomic findings<br>7. System re-triggers matching engine with enriched profile |
| **Postcondition** | Genomic data annotated; matches updated |

---

## 6. Requirements Traceability Matrix

| Requirement | Project Spec Section | Use Case | Test Case |
|---|---|---|---|
| FR-101 | §3.1, §5.4 | UC-001 | TC-101 |
| FR-201 | §5.1 | UC-002 | TC-201 |
| FR-301 | §5.2 | UC-006 | TC-301 |
| FR-401 | §5.3, §3.1 | UC-003 | TC-401 |
| FR-501 | §5.4 | UC-001, UC-003 | TC-501 |
| FR-601 | §5.5 | UC-004 | TC-601 |
| FR-701 | §3.1 | — | TC-701 |
| FR-801 | §3.1 | — | TC-801 |
| FR-901 | §3.1 | UC-005 | TC-901 |
| FR-1001 | §4.2 | — | TC-1001 |
| NFR-301 | §4.2 | — | TC-NFR-301 |
| NFR-501 | §2.2 | — | TC-NFR-501 |

---

## 7. Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Project Manager | _________________ | _________________ | ________ |
| Lead Oncology Advisor | _________________ | _________________ | ________ |
| Security/Compliance Officer | _________________ | _________________ | ________ |
| Technical Lead | _________________ | _________________ | ________ |

---

*End of Document — CMMS-SRS-001 v1.0*
