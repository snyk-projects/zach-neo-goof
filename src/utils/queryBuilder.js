// Steps 3-4 (PROPAGATION): tainted strings are spliced into the SQL statement
// across several helper functions using plain string concatenation.

function appendSearch(sql, search) {
  if (search) {
    sql += " AND title LIKE '%" + search + "%'";
  }
  return sql;
}

// Identifiers (column names, direction) cannot be bound as parameters, so
// they need an allowlist. This code has none.
function appendOrder(sql, sortBy, direction) {
  if (sortBy) {
    sql += ' ORDER BY ' + sortBy + ' ' + (direction || 'ASC');
  }
  return sql;
}

function buildReportQuery(owner, search, sortBy, direction) {
  let sql =
    "SELECT id, title, owner, status, created_at FROM reports WHERE owner = '" + owner + "'";
  sql = appendSearch(sql, search);
  sql = appendOrder(sql, sortBy, direction);
  return sql;
}

module.exports = { buildReportQuery };
