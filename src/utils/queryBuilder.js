// Steps 3-4 (PROPAGATION): tainted values are spliced into SQL fragments by
// string concatenation, template literals, and array map/join, then
// the fragments are assembled into one statement.

function buildWhere(criteria) {
  const clauses = [];

  if (criteria.owner) {
    clauses.push("owner = '" + criteria.owner + "'");
  }

  if (criteria.search) {
    clauses.push(`title LIKE '%${criteria.search}%'`);
  }

  if (criteria.status && criteria.status.length > 0) {
    const list = criteria.status.map(s => `'${s}'`).join(', ');
    clauses.push('status IN (' + list + ')');
  }

  return clauses.length > 0 ? 'WHERE ' + clauses.join(' AND ') : '';
}

// Identifiers (column names, direction) cannot be bound as parameters, so
// they need an allowlist. This code has none.
function buildOrder(sortBy, direction) {
  if (!sortBy) {
    return '';
  }
  return `ORDER BY ${sortBy} ${direction || 'ASC'}`;
}

function buildLimit(limit) {
  return limit ? 'LIMIT ' + limit : '';
}

function buildReportQuery(criteria) {
  return [
    'SELECT id, title, owner, status, created_at FROM reports',
    buildWhere(criteria),
    buildOrder(criteria.sortBy, criteria.direction),
    buildLimit(criteria.limit)
  ]
    .filter(Boolean)
    .join(' ');
}

module.exports = { buildReportQuery };
