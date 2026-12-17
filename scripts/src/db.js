const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../notpasvord.env') });

/**
 * Пул подключений к базе данных MySQL кофейни.
 * @type {Object}
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: 3306,
  user: process.env.DB_USER || 'ilya',
  password: process.env.DB_PASS || '132435',
  database: process.env.DB_NAME || 'cafe_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
