// Step 2 (controller): normalizes input before it reaches the service.
// The "sanitizer" below is deliberately ineffective. It only strips "--" comment
// markers, so quotes, UNION, semicolons and subqueries all pass through. A scanner that
// treats any custom function as a sanitizer would miss this bug.
const service = require('../services/reportService');

function stripComments(value) {
  return typeof value === 'string' ? value.replace(/--/g, '') : value;
}

function toArray(value) {
  if (value === undefined || value === null || value === '') {
    return [];
  }
  return Array.isArray(value) ? value : String(value).split(',');
}

function normalizeCriteria(raw) {
  return {
    owner: stripComments((raw.owner || '').trim()),
    search: stripComments((raw.search || '').trim()),
    status: toArray(raw.status).map(s => stripComments(s.trim())),
    sortBy: raw.sortBy,
    direction: raw.direction,
    limit: raw.limit
  };
}

async function listReports(req, res, next) {
  try {
    const criteria = normalizeCriteria(req.filters);
    const rows = await service.getReport(criteria);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function saveReport(req, res, next) {
  try {
    const id = await service.saveReport(req.body.name, req.body.owner);
    res.status(201).json({ id });
  } catch (err) {
    next(err);
  }
}

async function runSavedReport(req, res, next) {
  try {
    const rows = await service.runSavedReport(req.params.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listReportsSafe(req, res, next) {
  try {
    const rows = await service.getReportSafe(req.query.owner, req.query.limit);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { listReports, saveReport, runSavedReport, listReportsSafe };
