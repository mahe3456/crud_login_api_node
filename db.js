const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '21MQ1A0576',
  database: 'userdb'
});

(async () => {
  try {
    const connection = await db.getConnection();
    console.log('✅ MySQL connected successfully!');
    connection.release();
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
  }
})();


module.exports = db;
