require('dotenv').config();
const app   = require('./src/app');
const pool  = require('./src/config/database');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    // Check connection with a simple query
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    console.log('✅  MySQL connected (Raw Queries Ready)');

    app.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
      console.log(`📌  Environment: ${process.env.NODE_ENV}`);
    });
  } catch (err) {
    console.error('❌  Unable to connect to MySQL:', err.message);
    process.exit(1);
  }
})();
