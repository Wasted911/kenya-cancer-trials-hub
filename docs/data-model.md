# Kenya Cancer Trials Hub — Data Model

This document outlines the database schema for the Kenya Cancer Trials Hub. The schema is implemented in PostgreSQL and focuses on storing clinical trial information synced from ClinicalTrials.gov.

## 1. Entity-Relationship Diagram

```
+----------------+       +-----------------+
|   conditions   |       |    sponsors     |
+----------------+       +-----------------+
| id (PK)        |       | id (PK)         |
| trial_nct_id   |>------| trial_nct_id    |
| condition      |   |   | name            |
+----------------+   |   | class           |
                     |   | role            |
                     |   +-----------------+
                     |
+----------------+   |   +-----------------+
|     trials     |---<   |    locations    |
+----------------+   |   +-----------------+
| nct_id (PK)    |   |   | id (PK)         |
| title          |   +---| trial_nct_id    |
| overall_status |       | facility        |
| phases         |       | city            |
| ...            |       | state           |
+----------------+       | country         |
                         | latitude        |
+----------------+       | longitude       |
|    sync_log    |       | status          |
+----------------+       +-----------------+
| id (PK)        |
| started_at     |
| completed_at   |
| status         |
| records_fetched|
| error_details  |
| ...            |
+----------------+
```

## 2. Table Descriptions

### `trials`
The core table storing the primary attributes of each clinical trial.

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | SERIAL | No | Internal primary key. |
| `nct_id` | TEXT | No | The NCT ID (ClinicalTrials.gov identifier), heavily indexed. |
| `title` | TEXT | Yes | The brief or official title of the study. |
| `brief_summary` | TEXT | Yes | A short description of the trial. |
| `overall_status` | TEXT | Yes | Current recruitment status (e.g., RECRUITING). |
| `phases` | TEXT[] | Yes | Array of phases (e.g., PHASE1, PHASE2). |
| `study_type` | TEXT | Yes | Observational or Interventional. |
| `enrollment_count` | INTEGER | Yes | Expected or actual number of participants. |
| `enrollment_type` | TEXT | Yes | Expected or Actual. |
| `start_date` | TEXT | Yes | When the trial started. |
| `primary_completion_date` | TEXT | Yes | Estimated primary completion date. |
| `completion_date` | TEXT | Yes | Estimated completion date. |
| `sponsor_name` | TEXT | Yes | The name of the lead sponsor. |
| `sponsor_class` | TEXT | Yes | The class of the lead sponsor (e.g., NIH, INDUSTRY). |
| `eligibility_criteria` | TEXT | Yes | Text block containing inclusion/exclusion rules. |
| `eligibility_sex` | TEXT | Yes | Gender restrictions (MALE, FEMALE, ALL). |
| `eligibility_min_age` | TEXT | Yes | Minimum age requirement. |
| `eligibility_max_age` | TEXT | Yes | Maximum age requirement. |
| `healthy_volunteers` | BOOLEAN | Yes | Whether healthy volunteers are accepted. |
| `last_update_date` | TEXT | Yes | Last update submitted to ClinicalTrials.gov. |
| `first_seen_at` | TIMESTAMPTZ | No | Timestamp of first database insertion. |
| `last_synced_at` | TIMESTAMPTZ | No | Timestamp of the last successful sync update. |
| `raw_json` | JSONB | Yes | The complete raw JSON object from CT.gov for debugging. |
| `search_vector` | TSVECTOR | Yes | Full-text search vector combining title, sponsor, and summary. |

### `conditions`
Stores the medical conditions associated with a trial. One trial can have multiple conditions.

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | SERIAL | No | Internal primary key. |
| `trial_nct_id` | TEXT | No | FK to `trials(nct_id)`. |
| `condition` | TEXT | Yes | Name of the condition/disease. |

### `sponsors`
Stores sponsor organisations (lead and collaborators).

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | SERIAL | No | Internal primary key. |
| `trial_nct_id` | TEXT | No | FK to `trials(nct_id)`. |
| `name` | TEXT | Yes | Name of the organisation. |
| `class` | TEXT | Yes | Class of the organisation (e.g., OTHER). |
| `role` | TEXT | Yes | 'LEAD' or 'COLLABORATOR'. |

### `locations`
Stores physical locations (facilities) associated with the trial, filtered primarily to Kenya.

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | SERIAL | No | Internal primary key. |
| `trial_nct_id` | TEXT | No | FK to `trials(nct_id)`. |
| `facility` | TEXT | Yes | Name of the hospital or research center. |
| `city` | TEXT | Yes | City. |
| `state` | TEXT | Yes | State or province. |
| `country` | TEXT | No | Default 'Kenya'. |
| `zip` | TEXT | Yes | Postal code. |
| `latitude` | NUMERIC | Yes | Geographic latitude (from API or geocoding). |
| `longitude` | NUMERIC | Yes | Geographic longitude (from API or geocoding). |
| `status` | TEXT | Yes | Location-specific recruitment status. |
| `created_at` | TIMESTAMPTZ | No | Insertion timestamp. |

### `sync_log`
An audit table tracking the success and failure of background sync operations.

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | SERIAL | No | Internal primary key. |
| `started_at` | TIMESTAMPTZ | No | Sync start time. |
| `completed_at` | TIMESTAMPTZ | Yes | Sync completion time. |
| `status` | TEXT | Yes | 'RUNNING', 'SUCCESS', or 'FAILED'. |
| `pages_fetched` | INT | Yes | Number of API pages processed. |
| `records_fetched` | INT | Yes | Total records pulled. |
| `records_inserted` | INT | Yes | Total records upserted. |
| `records_updated` | INT | Yes | Total records updated. |
| `records_skipped` | INT | Yes | Records skipped due to missing IDs. |
| `error_count` | INT | Yes | Total failed upserts. |
| `error_details` | JSONB | Yes | Array of error messages. |
| `duration_ms` | INT | Yes | Total duration of the sync in ms. |

## 3. Key Field Notes
* **Phases Array:** `phases` is stored as a `TEXT[]` array directly on the `trials` table. Because phases are simple enumerable strings (e.g., PHASE1) and a trial rarely has more than two, an array is highly efficient and avoids a complex join table.
* **raw_json:** Storing the raw API response in `JSONB` provides a fallback mechanism if the CT.gov API changes or if we realise later that we need to extract additional fields without re-running an API sync across thousands of trials.
* **search_vector:** Full-text search is implemented via a database trigger (Migration 001). On `INSERT` or `UPDATE`, a trigger combines `title` (Weight A), `sponsor_name` (Weight B), and `brief_summary` (Weight C) into the `TSVECTOR` column, enabling rapid, weighted text queries.
* **Delete-and-Reinsert:** For child tables (`conditions`, `sponsors`, `locations`), we use a robust delete-and-reinsert strategy during upsert (`DELETE FROM table WHERE trial_nct_id=$1; INSERT ...`). This ensures that if the remote data removes a condition, our local database perfectly mirrors it without complex diffing logic.

## 4. Data Quality Characteristics
* **Kenya Filtering:** All location data is strictly filtered to `country='Kenya'` during ingestion to maintain regional relevance.
* **Conditions:** "Cervical Cancer" and "Breast Cancer" typically dominate the condition frequencies based on historical regional focuses.
* **Sponsors:** There is often a mix of international pharmaceutical sponsors (e.g., AstraZeneca, Novartis) as 'LEAD', with local institutions (like Kenyatta National Hospital or Moi Teaching and Referral Hospital) acting as collaborators or trial locations.
