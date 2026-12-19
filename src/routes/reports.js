// Step 1 (SOURCE): untrusted HTTP input enters here.
//
// Taint flow for GET /api/reports (5 files):
//   routes/reports.js        req.query / req.body.filters  -> req.filters
//   controllers/reportController.js   normalizeCriteria()  (weak "sanitizer")
//   services/reportService.js         getReport()          merge defaults
//   utils/queryBuilder.js             buildReportQuery()   string concatenation
//   repositories/reportRepository.js  pool.query(sql)      SINK
//
// Expected SAST findings:
//   GET  /api/reports              -> SQL injection (multi-file, direct flow)
//   GET  /api/reports/saved/:id/run -> SQL injection (second-order, via DB)
//   GET  /api/reports/safe         -> no finding (parameterized control)
const express = require('express');
const controller = require('../controllers/reportController');

const router = express.Router();

// Merge query-string and JSON-body filters into a single object.
function collectFilters(req, res, next) {
  req.filters = Object.assign({}, req.query, (req.body && req.body.filters) || {});
  next();
}

router.get('/', collectFilters, controller.listReports);
router.post('/saved', controller.saveReport);
router.get('/saved/:id/run', controller.runSavedReport);
router.get('/safe', controller.listReportsSafe);

module.exports = router;
