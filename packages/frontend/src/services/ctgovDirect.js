import { API_BASE } from '../utils/constants';

/**
 * ClinicalTrials.gov direct API client.
 * Falls back to fetching directly from the public API when the backend is unavailable.
 */

const CTGOV_API = 'https://clinicaltrials.gov/api/v2';

/**
 * Check if the backend API is available.
 * @returns {Promise<boolean>}
 */
async function isBackendAvailable() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

// Cache the backend check result
let _backendAvailable = null;

async function checkBackend() {
  if (_backendAvailable === null) {
    _backendAvailable = await isBackendAvailable();
  }
  return _backendAvailable;
}

/**
 * Fetch trials directly from ClinicalTrials.gov API v2.
 * Used as a fallback when the backend is not available.
 */
export async function fetchTrialsFromCtGov() {
  const url = new URL(`${CTGOV_API}/studies`);
  url.searchParams.set('query.cond', 'Cancer');
  url.searchParams.set('query.locn', 'Kenya');
  url.searchParams.set('pageSize', '200');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`ClinicalTrials.gov API returned ${response.status}`);

  const data = await response.json();
  return (data.studies || []).map(normaliseStudy);
}

/**
 * Normalise a raw ClinicalTrials.gov study into our internal format.
 */
function normaliseStudy(study) {
  const proto = study.protocolSection || {};
  const id = proto.identificationModule || {};
  const status = proto.statusModule || {};
  const design = proto.designModule || {};
  const sponsor = proto.sponsorCollaboratorsModule || {};
  const eligibility = proto.eligibilityModule || {};
  const conditions = proto.conditionsModule || {};
  const description = proto.descriptionModule || {};
  const contacts = proto.contactsLocationsModule || {};

  const phases = design.phases || [];
  const locs = (contacts.locations || [])
    .filter((l) => l.country === 'Kenya' || !l.country)
    .map((l) => ({
      facility: l.facility || null,
      city: l.city || null,
      country: l.country || 'Kenya',
      lat: l.geoPoint?.lat || null,
      lng: l.geoPoint?.lon || null,
    }));

  return {
    nctId: id.nctId || 'UNKNOWN',
    title: id.briefTitle || id.officialTitle || 'Untitled',
    status: status.overallStatus || 'UNKNOWN',
    phases,
    enrollment: design.enrollmentInfo?.count || null,
    startDate: status.startDateStruct?.date || null,
    endDate: status.completionDateStruct?.date || null,
    description: description.briefSummary || null,
    eligibility: eligibility.eligibilityCriteria || null,
    studyType: design.studyType || null,
    sponsorName: sponsor.leadSponsor?.name || null,
    conditions: conditions.conditions || [],
    locations: locs,
    sponsors: sponsor.leadSponsor ? [{ name: sponsor.leadSponsor.name, type: 'LEAD' }] : [],
  };
}

/**
 * Compute analytics summary from an array of normalised trials.
 */
export function computeAnalytics(trials) {
  const statusCounts = {};
  const phaseCounts = {};
  const conditionCounts = {};
  const sponsorCounts = {};
  const yearCounts = {};
  const locationData = [];

  for (const t of trials) {
    // Status
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;

    // Phases
    if (t.phases.length === 0) {
      phaseCounts['NA'] = (phaseCounts['NA'] || 0) + 1;
    } else {
      for (const p of t.phases) {
        phaseCounts[p] = (phaseCounts[p] || 0) + 1;
      }
    }

    // Conditions
    for (const c of t.conditions) {
      conditionCounts[c] = (conditionCounts[c] || 0) + 1;
    }

    // Sponsors
    if (t.sponsorName) {
      sponsorCounts[t.sponsorName] = (sponsorCounts[t.sponsorName] || 0) + 1;
    }

    // Timeline
    if (t.startDate) {
      const year = t.startDate.substring(0, 4);
      yearCounts[year] = (yearCounts[year] || 0) + 1;
    }

    // Locations
    for (const loc of t.locations) {
      if (loc.lat && loc.lng) {
        const existing = locationData.find(
          (l) => l.lat === loc.lat && l.lng === loc.lng
        );
        if (existing) {
          existing.trialCount++;
        } else {
          locationData.push({ ...loc, trialCount: 1 });
        }
      }
    }
  }

  const uniqueSponsors = new Set(trials.map((t) => t.sponsorName).filter(Boolean));
  const uniqueConditions = new Set(trials.flatMap((t) => t.conditions));

  return {
    summary: {
      total: trials.length,
      recruiting: statusCounts['RECRUITING'] || 0,
      completed: statusCounts['COMPLETED'] || 0,
      activeNotRecruiting: statusCounts['ACTIVE_NOT_RECRUITING'] || 0,
      notYetRecruiting: statusCounts['NOT_YET_RECRUITING'] || 0,
      uniqueSponsors: uniqueSponsors.size,
      uniqueConditions: uniqueConditions.size,
    },
    statusDistribution: {
      data: Object.entries(statusCounts)
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count),
    },
    phases: {
      data: Object.entries(phaseCounts)
        .map(([phase, count]) => ({ phase, count }))
        .sort((a, b) => {
          const order = { EARLY_PHASE1: 0, PHASE1: 1, PHASE2: 2, PHASE3: 3, PHASE4: 4, NA: 5 };
          return (order[a.phase] ?? 99) - (order[b.phase] ?? 99);
        }),
    },
    conditions: {
      data: Object.entries(conditionCounts)
        .map(([condition, count]) => ({ condition, count }))
        .sort((a, b) => b.count - a.count),
    },
    sponsors: {
      data: Object.entries(sponsorCounts)
        .map(([sponsor, count]) => ({ sponsor, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 50),
    },
    timeline: {
      data: Object.entries(yearCounts)
        .map(([year, count]) => ({ year, count }))
        .sort((a, b) => a.year.localeCompare(b.year)),
    },
    locations: {
      data: locationData.sort((a, b) => b.trialCount - a.trialCount),
    },
  };
}

export { checkBackend };
