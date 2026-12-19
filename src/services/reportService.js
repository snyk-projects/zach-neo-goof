// Step 3 (service layer): builds the query and calls the repository.
// Also holds the second-order flow: values stored earlier are read back from
// the database and then used to build SQL.
const queryBuilder = require('../utils/queryBuilder');
const repository = require('../repositories/reportRepository');

function getReport(owner, search, sortBy, direction, callback) {
  const sql = queryBuilder.buildReportQuery(owner, search, sortBy, direction);
  console.log('Running report query: ' + sql);
  repository.findByQuery(sql, callback);
}

function saveReport(name, owner, callback) {
  repository.insertSavedReport(name, owner, callback);
}

// Second-order SQL injection: the INSERT is parameterized (safe), but the stored
// name/owner are later concatenated into a new query without sanitizing.
// Most static analyzers do not track taint through the database, so this one
// is expected to be missed.
function runSavedReport(id, callback) {
  repository.findSavedReportById(id, (err, rows) => {
    if (err || !rows || rows.length === 0) {
      return callback(err, []);
    }
    const saved = rows[0];
    const sql = queryBuilder.buildReportQuery(saved.owner, saved.name);
    return repository.findByQuery(sql, callback);
  });
}

function getReportSafe(owner, callback) {
  repository.findByOwnerSafe(owner, callback);
}

module.exports = { getReport, saveReport, runSavedReport, getReportSafe };
