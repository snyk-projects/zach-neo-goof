// Step 5 (SINK): the repository runs whatever SQL string it is handed.
// The connection is created in this file so the query() call is clearly a MySQL call.
const mysql = require('mysql');

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'reports',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'reports_demo'
});

function findByQuery(sql, callback) {
  // VULNERABLE SINK: raw string passed to query() with no bind parameters.
  connection.query(sql, callback);
}

// Diagnostic canary: the shortest possible flow (route -> repository).
// If Snyk reports this but not the longer chain, the sink is modelled correctly
// and the gap is in cross-file data-flow tracking.
function findByIdDirect(id, callback) {
  connection.query("SELECT id, title, owner FROM reports WHERE id = '" + id + "'", callback);
}

// ---- Safe (parameterized) functions: SAST should NOT flag these. ----

function findByOwnerSafe(owner, callback) {
  connection.query(
    'SELECT id, title, owner, status, created_at FROM reports WHERE owner = ?',
    [owner],
    callback
  );
}

function insertSavedReport(name, owner, callback) {
  connection.query(
    'INSERT INTO saved_reports (name, owner) VALUES (?, ?)',
    [name, owner],
    callback
  );
}

function findSavedReportById(id, callback) {
  connection.query('SELECT id, name, owner FROM saved_reports WHERE id = ?', [id], callback);
}

module.exports = {
  findByQuery,
  findByIdDirect,
  findByOwnerSafe,
  insertSavedReport,
  findSavedReportById
};
