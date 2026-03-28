const { Router } = require('express');
const pool = require('../../config/database');
const R = require('../../utils/response');

const router = Router();

/**
 * GET /api/categories — Fetching categories with Raw SQL
 */
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT id, name FROM categories ORDER BY name ASC');
    return R.success(res, rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
