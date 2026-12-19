// Step 5 (SINK): the repository executes whatever SQL string it is handed.
// Nothing in this file looks wrong on its own. The vulnerability only
// shows up when the data flow is traced back through four other files.
const pool = require('../db/connection');

function execute(sql) {
  return new Promise((resolve, reject) => {
    // VULNERABLE SINK: raw string passed to query() with no bind parameters.
    pool.query(sql, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

function findByQuery(sql) {
  return execute(sql);
}

// ---- Safe (parameterized) functions: SAST should NOT flag these. ----

function findByOwnerSafe(owner, limit) {
  return new Promise((resolve, reject) => {
    pool.query(
      'SELECT id, title, owner, status, created_at FROM reports WHERE owner = ? LIMIT ?',
      [owner, Number(limit) || 50],
      (err, rows) => (err ? reject(err) : resolve(rows))
    );
  });
}

function insertSavedReport(name, owner) {
  return new Promise((resolve, reject) => {
    // Safe write: the value is stored as-is and is dangerous only when read back later.
    pool.query(
      'INSERT INTO saved_reports (name, owner) VALUES (?, ?)',
      [name, owner],
      (err, result) => (err ? reject(err) : resolve(result.insertId))
    );
  });
}

function findSavedReportById(id) {
  return new Promise((resolve, reject) => {
    pool.query(
      'SELECT id, name, owner FROM saved_reports WHERE id = ?',
      [id],
      (err, rows) => (err ? reject(err) : resolve(rows[0]))
    );
  });
}

module.exports = {
  findByQuery,
  findByOwnerSafe,
  insertSavedReport,
  findSavedReportById
};
