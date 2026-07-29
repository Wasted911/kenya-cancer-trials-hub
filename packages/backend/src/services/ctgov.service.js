const axios = require('axios');
const { logger } = require('../utils/logger');

const BASE_URL   = process.env.CTGOV_API_BASE    || 'https://clinicaltrials.gov/api/v2';
const CONDITION  = process.env.CTGOV_QUERY_CONDITION || 'Cancer';
const LOCATION   = process.env.CTGOV_QUERY_LOCATION  || 'Kenya';
const PAGE_SIZE  = parseInt(process.env.CTGOV_PAGE_SIZE || '200', 10);
const TIMEOUT_MS = parseInt(process.env.CTGOV_REQUEST_TIMEOUT_MS || '30000', 10);
const MAX_RETRY  = parseInt(process.env.CTGOV_MAX_RETRIES || '3', 10);

/**
 * Fetch a single page from the ClinicalTrials.gov API v2.
 * @param {string|null} pageToken  Pagination cursor; null for the first page.
 * @returns {Promise<{ studies: object[], nextPageToken: string|null }>}
 */
async function fetchPage(pageToken = null) {
  const params = {
    'query.cond': CONDITION,
    'query.locn': LOCATION,
    pageSize: PAGE_SIZE,
    format: 'json',
    fields: 'protocolSection',
  };
  if (pageToken) params.pageToken = pageToken;

  let attempt = 0;
  while (attempt < MAX_RETRY) {
    try {
      const { data } = await axios.get(`${BASE_URL}/studies`, {
        params,
        timeout: TIMEOUT_MS,
      });
      return {
        studies: data.studies || [],
        nextPageToken: data.nextPageToken || null,
      };
    } catch (err) {
      attempt++;
      const delay = 1000 * Math.pow(2, attempt - 1);
      logger.warn(`CT.gov fetch attempt ${attempt} failed: ${err.message}. Retrying in ${delay}ms`);
      if (attempt >= MAX_RETRY) throw err;
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

/**
 * Fetch ALL pages for the Kenya cancer trial query.
 * @param {function} [onPage]  Optional callback fired after each page: (pageNum, pageStudies, totalSoFar) => void
 * @returns {Promise<object[]>} Array of raw study objects from the API.
 */
async function fetchAllStudies(onPage) {
  let allStudies = [];
  let token = null;
  let page = 1;

  do {
    logger.info(`Fetching page ${page} from ClinicalTrials.gov…`);
    const { studies, nextPageToken } = await fetchPage(token);
    allStudies = allStudies.concat(studies);
    if (onPage) onPage(page, studies, allStudies.length);
    logger.info(`  Page ${page}: ${studies.length} studies (total so far: ${allStudies.length})`);
    token = nextPageToken;
    page++;
  } while (token);

  logger.info(`Fetch complete. Total records: ${allStudies.length}`);
  return allStudies;
}

module.exports = { fetchPage, fetchAllStudies };
