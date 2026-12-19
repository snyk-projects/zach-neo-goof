// Step 2 (controller): normalizes input before it reaches the service.
// The "sanitizer" below is deliberately ineffective. It only strips "--" comment
// markers, so quotes, UNION, semicolons and subqueries all pass through. A scanner that
// treats any custom function as a sanitizer would miss this bug.
const service = require('../services/reportService');

function stripComments(value) {
  return typeof value === 'string' ? value.replace(/--/g, '') : value;
}

function listReports(owner, search, sortBy, direction, res, next) {
  const cleanOwner = stripComments(owner);
  const cleanSearch = stripComments(search);

  service.getReport(cleanOwner, cleanSearch, sortBy, direction, (err, rows) => {
    if (err) {
      return next(err);
    }
    return res.json(rows);
  });
}

function saveReport(name, owner, res, next) {
  service.saveReport(name, owner, (err, result) => {
    if (err) {
      return next(err);
    }
    return res.status(201).json({ id: result.insertId });
  });
}

function runSavedReport(id, res, next) {
  service.runSavedReport(id, (err, rows) => {
    if (err) {
      return next(err);
    }
    return res.json(rows);
  });
}

function listReportsSafe(owner, res, next) {
  service.getReportSafe(owner, (err, rows) => {
    if (err) {
      return next(err);
    }
    return res.json(rows);
  });
}

module.exports = { listReports, saveReport, runSavedReport, listReportsSafe };
