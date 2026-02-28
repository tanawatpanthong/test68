// backend/db/knex.js
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const knex = require('knex');

const db = knex({
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'soldoutv1',
    database: process.env.DB_NAME || 'skills_db',
    port: Number(process.env.DB_PORT) || 3306,
    connectTimeout: 15000,
  },
  pool: { min: 0, max: 10, acquireTimeoutMillis: 20000 },
});

// เทสต์การเชื่อมต่อทันทีที่เปิดระบบ
db.raw('SELECT 1')
  .then(() => {
    console.log('✅ [DATABASE] เชื่อมต่อฐานข้อมูล MySQL สำเร็จแล้ว!');
  })
  .catch((err) => {
    console.error('❌ [DATABASE] เชื่อมต่อล้มเหลว! สาเหตุ:', err.message);
  });

module.exports = db;