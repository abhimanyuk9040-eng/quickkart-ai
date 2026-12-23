/**
 * Initializes the quickkart_db MySQL database from ../database/database.sql
 * and replaces placeholder password hashes with real bcrypt hashes.
 *
 * Usage: npm run db:init
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('../config/env');

async function initDatabase() {
  const sqlPath = path.resolve(__dirname, '../../database/database.sql');
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`database.sql not found at ${sqlPath}`);
  }

  console.log('Generating secure bcrypt password hashes...');
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const partnerHash = await bcrypt.hash('Partner@123', 10);
  const customerHash = await bcrypt.hash('Customer@123', 10);

  let sql = fs.readFileSync(sqlPath, 'utf8');
  sql = sql
    .replaceAll('$2a$10$REPLACE_WITH_NODE_INIT_HASH_ADMIN', adminHash)
    .replaceAll('$2a$10$REPLACE_WITH_NODE_INIT_HASH_PARTNER', partnerHash)
    .replaceAll('$2a$10$REPLACE_WITH_NODE_INIT_HASH_CUSTOMER', customerHash);

  console.log(`Connecting to MySQL at ${env.DB_HOST}:${env.DB_PORT} as ${env.DB_USER}...`);
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    console.log('Executing database.sql schema and seed data...');
    await connection.query(sql);
    console.log('✅ quickkart_db initialized successfully!');
    console.log('\nDemo Accounts:');
    console.log('  Admin:            admin@quickkart.in   / Admin@123');
    console.log('  Delivery Partner: rajesh@quickkart.in  / Partner@123');
    console.log('  Delivery Partner: vikram@quickkart.in  / Partner@123');
    console.log('  Customer:         ananya@example.com   / Customer@123');
    console.log('  Customer:         rohan@example.com    / Customer@123');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('❌ Failed to initialize database:', err.message);
  process.exit(1);
});
