// Step 1 (SOURCE): untrusted HTTP input enters here and is passed as plain
// string arguments (not objects or middleware-set properties) to the controller.
//
// Taint flow for GET /api/reports (5 files):
//   routes/reports.js                 req.query.*           SOURCE
//   controllers/reportController.js   stripComments()       weak "sanitizer"
//   services/reportService.js         getReport()           pass-through
//   utils/queryBuilder.js             buildReportQuery()    string concatenation
//   repositories/reportRepository.js  connection.query()    SINK
//
// Expected SAST findings:
//   GET  /api/reports/canary         -> SQL injection (2 files, diagnostic baseline)
//   GET  /api/reports                -> SQL injection (5 files, direct flow)
//   GET  /api/reports/saved/:id/run  -> SQL injection (second-order, via DB; often missed)
//   GET  /api/reports/safe           -> no finding (parameterized control)
const express = require('express');
const controller = require('../controllers/reportController');
const repository = require('../repositories/reportRepository');

const router = express.Router();

router.get('/canary', (req, res, next) => {
  repository.findByIdDirect(req.query.id, (err, rows) => {
    if (err) {
      return next(err);
    }
    return res.json(rows);
  });
});

router.get('/', (req, res, next) => {
  controller.listReports(
    req.query.owner,
    req.query.search,
    req.query.sortBy,
    req.query.direction,
    res,
    next
  );
});

router.post('/saved', (req, res, next) => {
  controller.saveReport(req.body.name, req.body.owner, res, next);
});

router.get('/saved/:id/run', (req, res, next) => {
  controller.runSavedReport(req.params.id, res, next);
});

router.get('/safe', (req, res, next) => {
  controller.listReportsSafe(req.query.owner, res, next);
});

module.exports = router;
