const express = require('express');
const db = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', async (req, res, next) => {
  try {
    const [farmersRes, fieldsRes, diseaseRes, schemesRes] = await Promise.all([
      db.query("SELECT COUNT(*)::int AS count FROM public.users WHERE role = 'farmer'"),
      db.query('SELECT COUNT(*)::int AS count FROM public.fields'),
      db.query('SELECT COUNT(*)::int AS count FROM public.disease_analyses'),
      db.query('SELECT COUNT(*)::int AS count FROM public.schemes WHERE is_active = true')
    ]);

    res.json({
      success: true,
      data: {
        total_farmers: farmersRes.rows[0].count,
        total_fields: fieldsRes.rows[0].count,
        total_disease_analyses: diseaseRes.rows[0].count,
        total_schemes: schemesRes.rows[0].count
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, name, email, phone, role, is_active, avatar_url, created_at
       FROM public.users
       ORDER BY created_at DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/schemes', async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM public.schemes ORDER BY created_at DESC');
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
