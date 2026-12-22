const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth.middleware');
const mandiService = require('../services/mandi.service');
const weatherService = require('../services/weather.service');

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const diseaseStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `disease-${req.user.id}-${uniqueSuffix}${path.extname(file.originalname) || '.jpg'}`);
  }
});
const uploadDisease = multer({ storage: diseaseStorage });

const DISEASE_PRESETS = {
  Wheat: {
    predicted_disease: 'Yellow Rust (Stripe Rust)',
    confidence: 0.91,
    severity: 'High',
    symptoms: 'Yellow-orange pustules forming narrow linear stripes on leaves.',
    recommendation: 'Apply propiconazole 25% EC (1 ml/L) immediately and scout neighboring plots.'
  },
  Rice: {
    predicted_disease: 'Brown Spot',
    confidence: 0.86,
    severity: 'Moderate',
    symptoms: 'Oval brown lesions with gray centers scattered across leaf blades.',
    recommendation: 'Apply mancozeb 75% WP (2 g/L) and balance potassium fertilization.'
  },
  Cotton: {
    predicted_disease: 'Bacterial Leaf Blight',
    confidence: 0.88,
    severity: 'Moderate',
    symptoms: 'Angular water-soaked spots turning dark brown along leaf veins.',
    recommendation: 'Spray copper oxychloride (2.5 g/L) and avoid excess nitrogen.'
  },
  Tomato: {
    predicted_disease: 'Early Blight',
    confidence: 0.9,
    severity: 'Moderate',
    symptoms: 'Dark concentric ring spots ("target spots") on older lower leaves.',
    recommendation: 'Prune heavily infected lower foliage and spray chlorothalonil or azoxystrobin.'
  },
  Potato: {
    predicted_disease: 'Late Blight',
    confidence: 0.92,
    severity: 'High',
    symptoms: 'Pale green water-soaked lesions expanding rapidly into dark necrotic areas.',
    recommendation: 'Spray metalaxyl + mancozeb immediately and improve field drainage.'
  }
};

const CROP_NPK = {
  Wheat: { n: 60, p: 30, k: 25 },
  Rice: { n: 55, p: 28, k: 30 },
  Maize: { n: 65, p: 32, k: 25 },
  Cotton: { n: 70, p: 35, k: 35 },
  Groundnut: { n: 20, p: 40, k: 30 },
  Mustard: { n: 45, p: 25, k: 20 },
  Tomato: { n: 50, p: 40, k: 45 },
  Potato: { n: 65, p: 45, k: 50 },
  Onion: { n: 55, p: 35, k: 40 },
  Chili: { n: 50, p: 35, k: 40 },
  Sugarcane: { n: 90, p: 45, k: 45 },
  Soybean: { n: 20, p: 45, k: 30 }
};

const toNullableNumber = (val) => {
  if (val === undefined || val === null || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
};

const toNullableDate = (val) => {
  if (val === undefined || val === null || val === '') return null;
  return val;
};

const getProfileByUserId = async (userId) => {
  const res = await db.query('SELECT * FROM public.profiles WHERE user_id = $1', [userId]);
  return res.rows[0] || null;
};

// Fields CRUD
router.get('/fields', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'SELECT * FROM public.fields WHERE farmer_id = $1 ORDER BY created_at DESC',
      [profile.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/fields/:id', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'SELECT * FROM public.fields WHERE id = $1 AND farmer_id = $2',
      [req.params.id, profile.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Field not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.post('/fields', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const { field_name, crop, acreage, soil_type, irrigation_type, latitude, longitude, planting_date, status } = req.body;
    if (!field_name || !field_name.trim()) {
      return res.status(400).json({ success: false, message: 'Field name is required' });
    }

    const result = await db.query(
      `INSERT INTO public.fields (
         farmer_id, field_name, crop, acreage, soil_type, irrigation_type,
         latitude, longitude, planting_date, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        profile.id,
        field_name.trim(),
        crop || null,
        toNullableNumber(acreage),
        soil_type || null,
        irrigation_type || null,
        toNullableNumber(latitude),
        toNullableNumber(longitude),
        toNullableDate(planting_date),
        status || 'active'
      ]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/fields/:id', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const existing = await db.query(
      'SELECT * FROM public.fields WHERE id = $1 AND farmer_id = $2',
      [req.params.id, profile.id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Field not found' });
    }

    const cur = existing.rows[0];
    const body = req.body;

    const result = await db.query(
      `UPDATE public.fields
       SET field_name = $1,
           crop = $2,
           acreage = $3,
           soil_type = $4,
           irrigation_type = $5,
           latitude = $6,
           longitude = $7,
           planting_date = $8,
           status = $9
       WHERE id = $10 AND farmer_id = $11
       RETURNING *`,
      [
        body.field_name !== undefined ? body.field_name : cur.field_name,
        body.crop !== undefined ? body.crop || null : cur.crop,
        body.acreage !== undefined ? toNullableNumber(body.acreage) : cur.acreage,
        body.soil_type !== undefined ? body.soil_type || null : cur.soil_type,
        body.irrigation_type !== undefined ? body.irrigation_type || null : cur.irrigation_type,
        body.latitude !== undefined ? toNullableNumber(body.latitude) : cur.latitude,
        body.longitude !== undefined ? toNullableNumber(body.longitude) : cur.longitude,
        body.planting_date !== undefined ? toNullableDate(body.planting_date) : cur.planting_date,
        body.status !== undefined ? body.status : cur.status,
        req.params.id,
        profile.id
      ]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/fields/:id', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'DELETE FROM public.fields WHERE id = $1 AND farmer_id = $2 RETURNING id',
      [req.params.id, profile.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Field not found' });
    }
    res.json({ success: true, message: 'Field deleted' });
  } catch (error) {
    next(error);
  }
});

// User quick update
router.put('/users/me', authenticate, async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      const userRes = await client.query(
        `UPDATE public.users
         SET name = COALESCE($1, name),
             phone = COALESCE($2, phone)
         WHERE id = $3
         RETURNING id, name, email, phone, role, is_active, avatar_url, created_at`,
        [name || null, phone || null, req.user.id]
      );
      await client.query(
        `UPDATE public.profiles
         SET full_name = COALESCE($1, full_name),
             phone = COALESCE($2, phone)
         WHERE user_id = $3`,
        [name || null, phone || null, req.user.id]
      );
      await client.query('COMMIT');
      res.json({ success: true, data: userRes.rows[0] });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
});

// Notifications
router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'SELECT * FROM public.notifications WHERE farmer_id = $1 ORDER BY created_at DESC',
      [profile.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.patch('/notifications/read-all', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    await db.query(
      'UPDATE public.notifications SET is_read = true WHERE farmer_id = $1 AND is_read = false',
      [profile.id]
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
});

router.patch('/notifications/:id/read', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'UPDATE public.notifications SET is_read = true WHERE id = $1 AND farmer_id = $2 RETURNING *',
      [req.params.id, profile.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Schemes
router.get('/schemes', authenticate, async (req, res, next) => {
  try {
    const { category, state, search } = req.query;
    const conditions = ['is_active = true'];
    const params = [];
    let idx = 1;

    if (category) {
      conditions.push(`LOWER(category) = LOWER($${idx++})`);
      params.push(category);
    }
    if (state) {
      conditions.push(`(state IS NULL OR LOWER(state) = LOWER($${idx++}))`);
      params.push(state);
    }
    if (search) {
      conditions.push(`(name ILIKE $${idx} OR COALESCE(description, '') ILIKE $${idx} OR COALESCE(benefits, '') ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const result = await db.query(
      `SELECT * FROM public.schemes WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`,
      params
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/schemes/eligible', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      `SELECT * FROM public.schemes
       WHERE is_active = true
         AND (state IS NULL OR $1::text IS NULL OR LOWER(state) = LOWER($1))
         AND (min_land_size IS NULL OR $2::numeric IS NULL OR $2 >= min_land_size)
         AND (max_land_size IS NULL OR $2::numeric IS NULL OR $2 <= max_land_size)
         AND (target_gender IS NULL OR target_gender = 'all' OR $3::text IS NULL OR LOWER(target_gender) = LOWER($3))
         AND (target_crop IS NULL OR target_crop = 'all' OR $4::text IS NULL OR LOWER(target_crop) = LOWER($4))
       ORDER BY created_at DESC`,
      [profile.state || null, profile.land_size ?? null, profile.gender || null, profile.primary_crop || null]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/schemes/:id', authenticate, async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM public.schemes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Scheme not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Disease Analysis (Stores uploaded image via Multer & analysis record in PostgreSQL)
router.post('/disease/analyze', authenticate, uploadDisease.single('file'), async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const crop = req.body.crop || 'Wheat';
    const fieldId = req.body.field_id || null;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const preset = DISEASE_PRESETS[crop] || {
      predicted_disease: 'Healthy Crop',
      confidence: 0.9,
      severity: 'None',
      symptoms: `Leaves of ${crop} show normal coloration and healthy vigor.`,
      recommendation: 'Continue standard irrigation and preventive field monitoring.'
    };

    const result = await db.query(
      `INSERT INTO public.disease_analyses (
         farmer_id, field_id, crop, predicted_disease, severity,
         symptoms, recommendation, confidence, image_url, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'completed')
       RETURNING *`,
      [
        profile.id,
        fieldId,
        crop,
        preset.predicted_disease,
        preset.severity,
        preset.symptoms,
        preset.recommendation,
        preset.confidence,
        imageUrl
      ]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/disease/history', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'SELECT * FROM public.disease_analyses WHERE farmer_id = $1 ORDER BY created_at DESC',
      [profile.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/disease/:id', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      'SELECT * FROM public.disease_analyses WHERE id = $1 AND farmer_id = $2',
      [req.params.id, profile.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Fertilizer Recommendations
router.get('/fertilizer/history', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const result = await db.query(
      `SELECT
         id, farmer_id, field_id, crop, soil_type, growth_stage,
         n_recommended AS nitrogen,
         p_recommended AS phosphorus,
         k_recommended AS potassium,
         soil_health_score, recommendation, status, created_at
       FROM public.fertilizer_recommendations
       WHERE farmer_id = $1
       ORDER BY created_at DESC`,
      [profile.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/fertilizer/recommend', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const { crop = 'Wheat', soil_type = 'Loamy', growth_stage = 'Vegetative', field_id } = req.body;
    const base = CROP_NPK[crop] || { n: 50, p: 30, k: 25 };

    const stageMultiplier = growth_stage.includes('Sowing')
      ? { n: 0.7, p: 1.2, k: 1.1 }
      : growth_stage.includes('Flowering') || growth_stage.includes('Grain')
      ? { n: 0.85, p: 0.9, k: 1.15 }
      : { n: 1.0, p: 1.0, k: 1.0 };

    const soilAdjustN = soil_type.includes('Sandy') ? 1.1 : soil_type.includes('Black') ? 0.95 : 1.0;

    const nitrogen = Math.round(base.n * stageMultiplier.n * soilAdjustN);
    const phosphorus = Math.round(base.p * stageMultiplier.p);
    const potassium = Math.round(base.k * stageMultiplier.k);
    const recommendation = `For ${crop} in ${soil_type} soil during ${growth_stage}, apply ${nitrogen} kg/acre Nitrogen (split into 2 doses), ${phosphorus} kg/acre Phosphorus (DAP/SSP), and ${potassium} kg/acre Potassium (MOP) with light irrigation.`;

    const result = await db.query(
      `INSERT INTO public.fertilizer_recommendations (
         farmer_id, field_id, crop, soil_type, growth_stage,
         n_recommended, p_recommended, k_recommended, soil_health_score, recommendation, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 82, $9, 'completed')
       RETURNING
         id, farmer_id, field_id, crop, soil_type, growth_stage,
         n_recommended AS nitrogen,
         p_recommended AS phosphorus,
         k_recommended AS potassium,
         soil_health_score, recommendation, status, created_at`,
      [profile.id, field_id || null, crop, soil_type, growth_stage, nitrogen, phosphorus, potassium, recommendation]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Dashboard Summary
router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const [fieldsRes, unreadNotifsRes, recentNotifsRes, schemesCountRes, diseasesRes, latestPrices, weather] =
      await Promise.all([
        db.query('SELECT status, acreage, crop FROM public.fields WHERE farmer_id = $1', [profile.id]),
        db.query(
          'SELECT COUNT(*)::int AS count FROM public.notifications WHERE farmer_id = $1 AND is_read = false',
          [profile.id]
        ),
        db.query(
          'SELECT * FROM public.notifications WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 5',
          [profile.id]
        ),
        db.query('SELECT COUNT(*)::int AS count FROM public.schemes WHERE is_active = true'),
        db.query(
          'SELECT * FROM public.disease_analyses WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 3',
          [profile.id]
        ),
        mandiService.getPricesFromDB({ limit: 5 }).catch(() => []),
        weatherService.getCurrentWeather({ location: profile.state || 'Punjab' }).catch(() => null)
      ]);

    let activeFields = 0;
    let totalLandAcres = 0;
    const currentCrops = new Set();

    fieldsRes.rows.forEach((f) => {
      if (f.status === 'active') activeFields++;
      if (f.acreage) totalLandAcres += Number(f.acreage);
      if (f.crop) currentCrops.add(f.crop);
    });

    res.json({
      success: true,
      data: {
        farmer_name: profile.full_name || req.user.name || 'Farmer',
        total_fields: fieldsRes.rows.length,
        active_fields: activeFields,
        total_land_acres: totalLandAcres,
        current_crops: Array.from(currentCrops),
        available_schemes: schemesCountRes.rows[0]?.count || 0,
        weather,
        latest_prices: latestPrices,
        recent_disease_analyses: diseasesRes.rows,
        recent_notifications: recentNotifsRes.rows,
        unread_notifications: unreadNotifsRes.rows[0]?.count || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
