// Step 3 (service layer): merges defaults, builds the query, calls the repository.
// Also holds the second-order flow: a value stored earlier is read back from
// the database and then used to build SQL.
const { buildReportQuery } = require('../utils/queryBuilder');
const repository = require('../repositories/reportRepository');

const DEFAULTS = {
  direction: 'ASC',
  limit: 50
};

async function getReport(criteria) {
  const merged = Object.assign({}, DEFAULTS, criteria);
  const sql = buildReportQuery(merged);

  console.log('Running report query: ' + sql);

  return repository.findByQuery(sql);
}

async function saveReport(name, owner) {
  return repository.insertSavedReport(name, owner);
}

// Second-order SQL injection: the INSERT above is parameterized (safe), but the
// stored name/owner are later concatenated into a new query without sanitizing.
async function runSavedReport(id) {
  const saved = await repository.findSavedReportById(id);

  if (!saved) {
    return [];
  }

  const sql = buildReportQuery({
    owner: saved.owner,
    search: saved.name,
    limit: DEFAULTS.limit
  });

  return repository.findByQuery(sql);
}

async function getReportSafe(owner, limit) {
  return repository.findByOwnerSafe(owner, limit);
}

module.exports = { getReport, saveReport, runSavedReport, getReportSafe };
