/**
 * Maps a raw ClinicalTrials.gov v2 protocolSection object to the internal schema.
 * Returns null for any field absent in the source — never substitutes defaults.
 *
 * @param {object} study  Raw study object from the CT.gov API response.
 * @returns {{ trial, conditions, sponsors, locations }}
 */
function normalise(study) {
  const p = study.protocolSection || {};

  const id      = p.identificationModule      || {};
  const status  = p.statusModule              || {};
  const design  = p.designModule              || {};
  const cond    = p.conditionsModule          || {};
  const sponsor = p.sponsorCollaboratorsModule|| {};
  const elig    = p.eligibilityModule         || {};
  const contacts= p.contactsLocationsModule   || {};
  const desc    = p.descriptionModule         || {};

  // ── Core trial record ──────────────────────────────────────────────────
  const trial = {
    nct_id:                   id.nctId                           || null,
    title:                    id.briefTitle                      || null,
    brief_summary:            desc.briefSummary                  || null,
    overall_status:           status.overallStatus               || null,
    phases:                   design.phases                      || [],
    study_type:               design.studyType                   || null,
    enrollment_count:         design.enrollmentInfo?.count       ?? null,
    enrollment_type:          design.enrollmentInfo?.type        || null,
    start_date:               status.startDateStruct?.date       || null,
    primary_completion_date:  status.primaryCompletionDateStruct?.date || null,
    completion_date:          status.completionDateStruct?.date  || null,
    sponsor_name:             sponsor.leadSponsor?.name          || null,
    sponsor_class:            sponsor.leadSponsor?.class         || null,
    eligibility_criteria:     elig.eligibilityCriteria           || null,
    eligibility_sex:          elig.sex                           || null,
    eligibility_min_age:      elig.minimumAge                    || null,
    eligibility_max_age:      elig.maximumAge                    || null,
    healthy_volunteers:       elig.healthyVolunteers === 'Yes'   ? true
                            : elig.healthyVolunteers === 'No'    ? false
                            : null,
    last_update_date:         status.lastUpdateSubmitDate        || null,
    raw_json:                 JSON.stringify(p),
  };

  // ── Conditions ──────────────────────────────────────────────────────────
  const conditions = (cond.conditions || []).map(c => ({
    trial_nct_id: trial.nct_id,
    condition:    c,
  }));

  // ── Sponsors ────────────────────────────────────────────────────────────
  const sponsors = [];
  if (sponsor.leadSponsor?.name) {
    sponsors.push({
      trial_nct_id: trial.nct_id,
      name:         sponsor.leadSponsor.name,
      class:        sponsor.leadSponsor.class || null,
      role:         'LEAD',
    });
  }
  (sponsor.collaborators || []).forEach(c => {
    sponsors.push({
      trial_nct_id: trial.nct_id,
      name:         c.name,
      class:        c.class || null,
      role:         'COLLABORATOR',
    });
  });

  // ── Locations (Kenya only) ───────────────────────────────────────────────
  const locations = (contacts.locations || [])
    .filter(l => l.country === 'Kenya')
    .map(l => ({
      trial_nct_id: trial.nct_id,
      facility:     l.facility    || null,
      city:         l.city        || null,
      state:        l.state       || null,
      country:      l.country,
      zip:          l.zip         || null,
      latitude:     l.geoPoint?.lat  ?? null,
      longitude:    l.geoPoint?.lon  ?? null,
      status:       l.status      || null,
    }));

  return { trial, conditions, sponsors, locations };
}

module.exports = { normalise };
