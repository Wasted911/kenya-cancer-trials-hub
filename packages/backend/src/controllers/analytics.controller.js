const analyticsService = require('../services/analytics.service');

/**
 * Analytics controller — handles HTTP requests for aggregate metrics.
 */

async function getSummary(req, res, next) {
  try {
    const data = await analyticsService.getSummary();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getConditions(req, res, next) {
  try {
    const data = await analyticsService.getConditions();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getPhases(req, res, next) {
  try {
    const data = await analyticsService.getPhases();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getSponsors(req, res, next) {
  try {
    const data = await analyticsService.getSponsors();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getTimeline(req, res, next) {
  try {
    const data = await analyticsService.getTimeline();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getLocations(req, res, next) {
  try {
    const data = await analyticsService.getLocations();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getStatusDistribution(req, res, next) {
  try {
    const data = await analyticsService.getStatusDistribution();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSummary,
  getConditions,
  getPhases,
  getSponsors,
  getTimeline,
  getLocations,
  getStatusDistribution,
};
