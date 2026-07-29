/**
 * Pagination helper utilities.
 * Handles offset-based pagination with validated limits.
 */

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/**
 * Parse and validate pagination parameters from request query.
 * @param {object} query - Express request query object
 * @returns {{ page: number, pageSize: number, offset: number }}
 */
function parsePagination(query) {
  let page = parseInt(query.page, 10);
  let pageSize = parseInt(query.pageSize, 10);

  if (isNaN(page) || page < 1) page = DEFAULT_PAGE;
  if (isNaN(pageSize) || pageSize < 1) pageSize = DEFAULT_PAGE_SIZE;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

  const offset = (page - 1) * pageSize;

  return { page, pageSize, offset };
}

/**
 * Build a paginated response envelope.
 * @param {Array} data - The page of results
 * @param {number} total - Total count of matching records
 * @param {number} page - Current page number
 * @param {number} pageSize - Items per page
 * @returns {{ data: Array, total: number, page: number, pageSize: number, totalPages: number }}
 */
function paginatedResponse(data, total, page, pageSize) {
  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

module.exports = { parsePagination, paginatedResponse };
