# Data Privacy Impact Assessment (DPIA)

## Cancer Medical Matching System (CMMS)

| Field | Value |
|---|---|
| **Document ID** | CMMS-DPIA-001 |
| **Version** | 1.0 |
| **Date** | 2026-08-03 |
| **Status** | Draft — Pending Review |
| **Classification** | Confidential — Internal Use Only |
| **Data Protection Officer** | _________________ (to be appointed) |

---

## 1. Introduction

### 1.1 Purpose

This Data Privacy Impact Assessment (DPIA) evaluates the privacy risks associated with the Cancer Medical Matching System (CMMS). It is required under:

- **GDPR Article 35** — mandatory for processing that is "likely to result in a high risk to the rights and freedoms of natural persons"
- **HIPAA Security Rule (45 CFR § 164.308)** — risk analysis requirement
- **Kenya Data Protection Act 2019, Section 31** — mandatory for processing sensitive personal data

CMMS processes **special category health data** (cancer diagnoses, genomic data, biomarkers) at scale, which triggers the DPIA requirement under all three frameworks.

### 1.2 Scope

This assessment covers all personal and health data processed by CMMS, including:

- Patient demographics and contact information
- Cancer diagnosis, staging, and treatment history
- Genomic/molecular profiling data (VCF, BAM, FASTQ files)
- Biomarker test results
- Clinical trial eligibility data
- Patient–clinician communications
- Geolocation data

---

## 2. Data Processing Overview

### 2.1 Data Categories

| Category | Data Elements | Sensitivity | Legal Basis (GDPR) |
|---|---|---|---|
| **Identity Data** | Name, DOB, email, phone | Personal | Art. 6(1)(b) — Contract |
| **Health Data** | Cancer type, stage, comorbidities, treatment history | Special Category | Art. 9(2)(h) — Healthcare |
| **Genomic Data** | VCF files, variant annotations, biomarker profiles | Special Category | Art. 9(2)(h) + explicit consent |
| **Location Data** | GPS coordinates, county, city | Personal | Art. 6(1)(f) — Legitimate interest |
| **Clinical Trial Data** | Eligibility status, pre-screening submissions | Health-adjacent | Art. 6(1)(b) — Contract |
| **Communication Data** | Messages between patient and care team | Personal + PHI | Art. 6(1)(b) — Contract |
| **Behavioural Data** | Login times, feature usage, journey progress | Personal | Art. 6(1)(f) — Legitimate interest |
| **AI/ML Processing** | Profile embeddings, match scores, model outputs | Derived | Art. 22 — Automated decisions |

### 2.2 Data Subjects

| Subject | Estimated Volume | Data Processed |
|---|---|---|
| Cancer patients | 10,000–100,000 (projected Year 1–3) | Full profile, genomics, matching |
| Oncologists | 500–2,000 | Professional profile, specialisations |
| Care coordinators / nurses | 200–500 | Account data, messaging |
| Hospital administrators | 50–100 | Account data, analytics access |

### 2.3 Data Flows

```
┌──────────┐                ┌──────────────────┐
│ Patient  │───Intake───▶   │  CMMS Platform   │
│          │   Form          │                  │
│          │◀──Matches───   │  ┌────────────┐  │
│          │                │  │ PostgreSQL │  │────▶ Backups (S3)
│          │───Genomic──▶   │  │ (PHI)      │  │
│          │   Upload       │  └────────────┘  │
│          │                │                  │
│          │◀──Messages──   │  ┌────────────┐  │
│          │                │  │ MongoDB    │  │
└──────────┘                │  │ (Genomics) │  │
                            │  └────────────┘  │
┌──────────┐                │                  │
│Clinician │◀──Queue─────   │  ┌────────────┐  │
│          │                │  │ S3 Storage │  │
│          │───Override──▶  │  │ (Files)    │  │
└──────────┘                │  └────────────┘  │
                            └────────┬─────────┘
                                     │
                            ┌────────▼─────────┐
                            │ External APIs    │
                            │ • ClinicalTrials │
                            │ • NVIDIA NIM     │
                            │ • EHR (FHIR)     │
                            └──────────────────┘
```

### 2.4 Third-Party Data Processors

| Processor | Data Shared | Purpose | DPA Status |
|---|---|---|---|
| **Cloud Provider** (AWS/Azure) | All data (hosted) | Infrastructure hosting | BAA required |
| **NVIDIA NIM** (cloud-hosted) | Anonymised text prompts | AI matching, embeddings | DPA required |
| **ClinicalTrials.gov** | None (read-only) | Trial data ingestion | N/A (public API) |
| **Twilio / SendGrid** | Phone/email | SMS/email notifications | DPA required |
| **EHR Vendor** (Epic/Cerner) | Patient clinical data | Bi-directional sync | BAA + DPA required |

---

## 3. Risk Assessment

### 3.1 Risk Matrix

| Risk ID | Risk Description | Likelihood | Impact | Risk Level | Mitigation |
|---|---|---|---|---|---|
| R-01 | **Unauthorised access to PHI** — breach of patient health records | Low | Critical | 🔴 High | MFA, RBAC, session timeouts, encryption, audit logging |
| R-02 | **Genomic data breach** — exposure of genetic information | Low | Critical | 🔴 High | Application-level encryption, separate storage, access controls |
| R-03 | **AI model bias** — discriminatory matching based on race/demographics | Medium | High | 🔴 High | Diverse training data, fairness audits, bias metrics, clinician override |
| R-04 | **AI automated decision harm** — incorrect match leads to delayed treatment | Medium | High | 🔴 High | CDS classification (advisory only), mandatory clinician review, explainable AI |
| R-05 | **Data sent to NVIDIA API** — PHI leakage via LLM prompts | Medium | High | 🔴 High | Anonymise/de-identify before API calls; self-host NIM for production |
| R-06 | **Insider threat** — staff access to patient records without need | Medium | Medium | 🟡 Medium | RBAC, minimum necessary access, comprehensive audit logging |
| R-07 | **Data retention excess** — retaining data beyond necessity | Low | Medium | 🟡 Medium | Automated retention policies, right-to-erasure workflow |
| R-08 | **Cross-border transfer** — patient data processed outside jurisdiction | Low | Medium | 🟡 Medium | Data residency controls, region-locked deployments |
| R-09 | **Third-party processor breach** — cloud/vendor compromise | Low | High | 🟡 Medium | BAAs, DPAs, encryption at rest, vendor security assessments |
| R-10 | **Consent withdrawal** — patient requests data deletion | Medium | Low | 🟢 Low | Automated erasure pipeline, GDPR data portability API |

### 3.2 Risk Heat Map

```
                    IMPACT
               Low    Medium    High    Critical
          ┌─────────┬─────────┬─────────┬──────────┐
High      │         │         │         │          │
          ├─────────┼─────────┼─────────┼──────────┤
LIKELIHOOD│         │         │ R-03    │          │
Medium    │         │ R-06    │ R-04    │          │
          │  R-10   │         │ R-05    │          │
          ├─────────┼─────────┼─────────┼──────────┤
Low       │         │ R-07    │ R-09    │ R-01     │
          │         │ R-08    │         │ R-02     │
          └─────────┴─────────┴─────────┴──────────┘
```

---

## 4. Privacy Safeguards & Controls

### 4.1 Data Minimisation

| Principle | Implementation |
|---|---|
| Collect only what is necessary | Intake form captures only clinically relevant fields |
| Purpose limitation | Each data element mapped to specific processing purpose |
| Storage limitation | Active records: 10 years; anonymised research data: indefinite |
| Automated purge | Records flagged for deletion after retention period expires |

### 4.2 Access Controls

| Control | Detail |
|---|---|
| **RBAC** | 6 roles with least-privilege access (see SRS FR-1004) |
| **MFA** | Required for all users accessing PHI |
| **Session management** | 15-min inactivity timeout (configurable per role) |
| **Account lockout** | 5 failed attempts → locked |
| **Break-the-glass** | Emergency access procedure with mandatory justification logging |
| **IP allowlisting** | Admin console restricted to facility IP ranges |

### 4.3 Encryption

| Scope | Standard | Implementation |
|---|---|---|
| Data in transit | TLS 1.3 | All HTTP, WebSocket, and API connections |
| Data at rest (DB) | AES-256 | Cloud-managed transparent data encryption |
| Data at rest (files) | AES-256 | S3 server-side encryption (SSE-KMS) |
| Sensitive fields | AES-256-GCM | Application-level encryption for genomic data, SSN |
| Backups | AES-256 | Encrypted with separate key; cross-region replication |

### 4.4 Anonymisation for AI/ML

Before sending data to external NVIDIA NIM APIs:

```
Patient Profile                    Anonymised Prompt
─────────────────                  ──────────────────
Name: Jane Doe            →       [REMOVED]
DOB: 1985-03-15           →       Age: 41
Phone: +254...            →       [REMOVED]
Cancer: Breast, Stage IIB →       Cancer: Breast, Stage IIB  [retained]
Biomarkers: HER2+, ER+    →       Biomarkers: HER2+, ER+    [retained]
Location: Nairobi          →       Region: Central Kenya      [generalised]
```

**Rule:** No direct identifiers (name, DOB, phone, email, ID number) are ever sent to external AI APIs. For production, self-hosted NVIDIA NIM containers eliminate external data transfer entirely.

### 4.5 Audit & Monitoring

| Requirement | Implementation |
|---|---|
| PHI access logging | Every read/write of patient data logged with user, timestamp, IP, fields accessed |
| Log retention | 6 years (HIPAA minimum) |
| Log immutability | Append-only table; no UPDATE/DELETE operations |
| Log review | Weekly automated anomaly detection; monthly manual review |
| Breach notification | Automated alerting within 1 hour; regulatory notification within 72 hours (GDPR) / 60 days (HIPAA) |

### 4.6 Data Subject Rights

| Right | GDPR Article | Implementation |
|---|---|---|
| **Right of access** | Art. 15 | Patient can view and download all their data from profile |
| **Right to rectification** | Art. 16 | Patient can edit their profile; clinician can request corrections |
| **Right to erasure** | Art. 17 | Automated deletion workflow; cascading across all services |
| **Right to portability** | Art. 20 | Export as JSON or PDF; FHIR-formatted export available |
| **Right to restrict processing** | Art. 18 | Patient can pause matching without deleting data |
| **Right to object** | Art. 21 | Patient can opt out of AI-based matching; manual referral path |
| **Rights re: automated decisions** | Art. 22 | Clinician review mandatory; patient can request human-only matching |

---

## 5. HIPAA-Specific Controls

### 5.1 Administrative Safeguards

| Control | Status |
|---|---|
| Security officer designation | Required — to be appointed |
| Workforce training | Annual HIPAA training for all staff with PHI access |
| Business Associate Agreements (BAAs) | Required with: cloud provider, NVIDIA (if cloud-hosted), EHR vendors, notification services |
| Incident response plan | Documented; tested quarterly |
| Contingency plan (DR/BC) | RTO < 1 hour, RPO < 15 minutes |

### 5.2 Technical Safeguards

| Control | Implementation |
|---|---|
| Unique user identification | Email-based accounts with UUID identifiers |
| Emergency access procedure | Break-the-glass with logged justification |
| Automatic logoff | 15-minute session timeout |
| Encryption | AES-256 at rest, TLS 1.3 in transit |
| Integrity controls | Database checksums; file upload hash verification |

### 5.3 Physical Safeguards

| Control | Implementation |
|---|---|
| Facility access controls | Cloud provider responsibility (SOC 2 certified data centres) |
| Workstation security | Managed devices with disk encryption for development team |
| Device controls | MDM policy for any mobile device accessing PHI |

---

## 6. Kenya Data Protection Act 2019 — Compliance

| Requirement | Section | Implementation |
|---|---|---|
| Lawful processing of sensitive data | §30 | Explicit consent obtained at intake; healthcare provision basis |
| DPIA for sensitive data | §31 | This document |
| Data Protection Officer | §37 | To be appointed |
| Cross-border transfer restrictions | §48 | Data residency in Kenya (or adequacy-assessed jurisdiction) |
| Data subject rights | §26–§29 | Access, correction, deletion, objection — all implemented |
| Breach notification | §43 | Commissioner notification within 72 hours |
| Registration with ODPC | §18 | Required before processing begins |

---

## 7. AI-Specific Privacy Considerations

### 7.1 EU AI Act Alignment

CMMS is classified as a **high-risk AI system** under the EU AI Act (Annex III, §5(b) — access to healthcare services) and must comply with:

| Requirement | Implementation |
|---|---|
| **Risk management system** | This DPIA + ongoing risk monitoring |
| **Data governance** | Training data quality standards; bias testing datasets |
| **Technical documentation** | Model cards for matching engine; version-controlled training logs |
| **Record-keeping** | All AI decisions logged with input, output, confidence score |
| **Transparency** | Patients informed that AI assists matching; explainable rationale |
| **Human oversight** | Clinician review mandatory before any recommendation is acted upon |
| **Accuracy & robustness** | Quarterly model evaluation; fairness metrics across demographics |

### 7.2 AI Fairness Controls

| Metric | Target | Measurement |
|---|---|---|
| Demographic parity | Match quality consistent across racial/ethnic groups | Quarterly audit |
| Equalized odds | False positive/negative rates equal across groups | Quarterly audit |
| Geographic equity | Rural patients receive matches of equal quality to urban | Monthly reporting |
| Age equity | No age-based discrimination in trial screening | Continuous monitoring |

---

## 8. Residual Risk Assessment

After implementing all controls described above:

| Risk | Initial Level | Residual Level | Accepted? |
|---|---|---|---|
| R-01 Unauthorised PHI access | 🔴 High | 🟢 Low | ✅ Yes |
| R-02 Genomic data breach | 🔴 High | 🟢 Low | ✅ Yes |
| R-03 AI model bias | 🔴 High | 🟡 Medium | ⚠️ Accepted with ongoing monitoring |
| R-04 Automated decision harm | 🔴 High | 🟢 Low | ✅ Yes (clinician override mandatory) |
| R-05 PHI leakage to NVIDIA API | 🔴 High | 🟢 Low | ✅ Yes (self-hosted NIM for production) |
| R-06 Insider threat | 🟡 Medium | 🟢 Low | ✅ Yes |
| R-07 Data retention excess | 🟡 Medium | 🟢 Low | ✅ Yes |
| R-08 Cross-border transfer | 🟡 Medium | 🟢 Low | ✅ Yes |
| R-09 Third-party breach | 🟡 Medium | 🟢 Low | ✅ Yes |
| R-10 Consent withdrawal | 🟢 Low | 🟢 Low | ✅ Yes |

---

## 9. Recommendations

1. **Appoint a Data Protection Officer** before any patient data is collected
2. **Register with Kenya ODPC** (Office of the Data Protection Commissioner) before processing begins
3. **Execute BAAs** with cloud provider and all data processors before production deployment
4. **Implement self-hosted NVIDIA NIM** containers before sending any real patient data through AI models
5. **Conduct penetration testing** before pilot deployment (Phase 5)
6. **Establish AI fairness review board** with clinical and ethics representation
7. **Schedule quarterly DPIA reviews** to reassess risks as system evolves

---

## 10. Approval & Sign-off

This DPIA must be approved before Phase 2 (Core Platform Development) commences.

| Role | Name | Signature | Date |
|---|---|---|---|
| Data Protection Officer | _________________ | _________________ | ________ |
| Project Manager | _________________ | _________________ | ________ |
| Security/Compliance Officer | _________________ | _________________ | ________ |
| Lead Oncology Advisor | _________________ | _________________ | ________ |
| Legal Counsel | _________________ | _________________ | ________ |

---

*End of Document — CMMS-DPIA-001 v1.0*
