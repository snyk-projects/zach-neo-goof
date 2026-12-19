// Step 6 (infrastructure): shared MySQL connection pool.
// Credentials come from the environment so this file adds no new hardcoded secrets.
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'reports',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'reports_demo',
  connectionLimit: 5
});

module.exports = pool;
