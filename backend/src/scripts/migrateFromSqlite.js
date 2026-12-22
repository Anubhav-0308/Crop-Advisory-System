const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('../config/db');

const EXPORT_PATH = path.join(__dirname, '../../../database/agriwise_export.json');
const SCHEMA_PATH = path.join(__dirname, '../../../database/schema.sql');

async function migrate() {
  if (!fs.existsSync(EXPORT_PATH)) {
    throw new Error(`Export file not found: ${EXPORT_PATH}`);
  }

  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const data = JSON.parse(fs.readFileSync(EXPORT_PATH, 'utf8'));

  const client = await db.getClient();
  try {
    const existingTablesRes = await client.query(
      "SELECT COUNT(*)::int AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users'"
    );
    if (existingTablesRes.rows[0].count === 0) {
      console.log('Applying PostgreSQL schema...');
      await client.query(schemaSql);
    } else {
      console.log('PostgreSQL tables already exist; skipping schema DDL.');
    }

    await client.query('BEGIN');

    const userIdMap = new Map(); // sqlite user id -> pg uuid
    const profileIdMap = new Map(); // sqlite profile id -> pg uuid
    const fieldIdMap = new Map(); // sqlite field id -> pg uuid
    const mandiIdMap = new Map(); // sqlite mandi id -> pg uuid
    const commodityIdMap = new Map(); // sqlite commodity id -> pg uuid

    const demoPasswordHash = await bcrypt.hash('cropvise123', 12);

    // 1. Migrate users (preserving existing accounts & passwords)
    for (const u of data.users || []) {
      const passwordHash = u.phone === '9876543210' ? demoPasswordHash : u.password_hash;
      const existing = await client.query('SELECT id FROM public.users WHERE phone = $1', [u.phone]);
      let pgUserId;
      if (existing.rows.length > 0) {
        pgUserId = existing.rows[0].id;
      } else {
        const res = await client.query(
          `INSERT INTO public.users (name, phone, email, password_hash, role, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id`,
          [
            u.name,
            u.phone,
            u.email || null,
            passwordHash,
            u.role || 'farmer',
            Boolean(u.is_active),
            u.created_at || new Date().toISOString(),
            u.updated_at || new Date().toISOString()
          ]
        );
        pgUserId = res.rows[0].id;
      }
      userIdMap.set(u.id, pgUserId);
    }

    // Ensure Demo Admin (9999999999 / cropvise123) exists for Login screen
    const demoAdminExisting = await client.query("SELECT id FROM public.users WHERE phone = '9999999999'");
    let demoAdminUserId;
    if (demoAdminExisting.rows.length > 0) {
      demoAdminUserId = demoAdminExisting.rows[0].id;
    } else {
      const res = await client.query(
        `INSERT INTO public.users (name, phone, email, password_hash, role, is_active)
         VALUES ('Demo Admin', '9999999999', 'demo-admin@aafarmer.local', $1, 'admin', true)
         RETURNING id`,
        [demoPasswordHash]
      );
      demoAdminUserId = res.rows[0].id;
    }

    // 2. Migrate farmer_profiles
    for (const p of data.farmer_profiles || []) {
      const pgUserId = userIdMap.get(p.user_id);
      if (!pgUserId) continue;
      const u = (data.users || []).find((x) => x.id === p.user_id);

      const existing = await client.query('SELECT id FROM public.profiles WHERE user_id = $1', [pgUserId]);
      let pgProfileId;
      if (existing.rows.length > 0) {
        pgProfileId = existing.rows[0].id;
      } else {
        const res = await client.query(
          `INSERT INTO public.profiles (
             user_id, full_name, phone, email, role, is_active, date_of_birth,
             gender, state, district, village, land_size, soil_type, irrigation_type,
             primary_crop, created_at, updated_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
           RETURNING id`,
          [
            pgUserId,
            u?.name || 'Farmer',
            u?.phone || `unknown-${p.id}`,
            u?.email || null,
            u?.role || 'farmer',
            u ? Boolean(u.is_active) : true,
            p.date_of_birth || null,
            p.gender || null,
            p.state || null,
            p.district || null,
            p.village || null,
            p.land_size ?? null,
            p.soil_type || null,
            p.irrigation_type || null,
            p.primary_crop || null,
            p.created_at || new Date().toISOString(),
            p.updated_at || new Date().toISOString()
          ]
        );
        pgProfileId = res.rows[0].id;
      }
      profileIdMap.set(p.id, pgProfileId);
    }

    // Ensure profiles exist for any users without a farmer_profile (including admins)
    const usersWithoutProfile = await client.query(
      `SELECT u.* FROM public.users u
       LEFT JOIN public.profiles p ON p.user_id = u.id
       WHERE p.id IS NULL`
    );
    for (const u of usersWithoutProfile.rows) {
      await client.query(
        `INSERT INTO public.profiles (user_id, full_name, phone, email, role, is_active, state)
         VALUES ($1, $2, $3, $4, $5, $6, 'Punjab')`,
        [u.id, u.name, u.phone, u.email, u.role, u.is_active]
      );
    }

    // 3. Migrate fields
    for (const f of data.fields || []) {
      const pgProfileId = profileIdMap.get(f.farmer_id);
      if (!pgProfileId) continue;

      const existing = await client.query(
        'SELECT id FROM public.fields WHERE farmer_id = $1 AND field_name = $2',
        [pgProfileId, f.field_name]
      );
      let pgFieldId;
      if (existing.rows.length > 0) {
        pgFieldId = existing.rows[0].id;
      } else {
        const res = await client.query(
          `INSERT INTO public.fields (
             farmer_id, field_name, crop, acreage, soil_type, irrigation_type,
             latitude, longitude, planting_date, status, created_at, updated_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           RETURNING id`,
          [
            pgProfileId,
            f.field_name,
            f.crop || null,
            f.acreage ?? null,
            f.soil_type || null,
            f.irrigation_type || null,
            f.latitude ?? null,
            f.longitude ?? null,
            f.planting_date || null,
            f.status || 'active',
            f.created_at || new Date().toISOString(),
            f.updated_at || new Date().toISOString()
          ]
        );
        pgFieldId = res.rows[0].id;
      }
      fieldIdMap.set(f.id, pgFieldId);
    }

    // 4. Migrate schemes
    for (const s of data.government_schemes || []) {
      await client.query(
        `INSERT INTO public.schemes (
           name, description, category, state, eligibility, benefits,
           documents_required, application_process, official_url, is_active,
           min_land_size, max_land_size, target_crop, target_gender, created_at, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
         ON CONFLICT (name) DO NOTHING`,
        [
          s.name,
          s.description || null,
          s.category || null,
          s.state || null,
          s.eligibility || null,
          s.benefits || null,
          s.documents_required || null,
          s.application_process || null,
          s.official_url || null,
          Boolean(s.is_active),
          s.min_land_size ?? null,
          s.max_land_size ?? null,
          s.target_crop || 'all',
          s.target_gender || 'all',
          s.created_at || new Date().toISOString(),
          s.updated_at || new Date().toISOString()
        ]
      );
    }

    // 5. Migrate mandis
    for (const m of data.mandis || []) {
      const res = await client.query(
        `INSERT INTO public.mandis (name, state, district, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (name, COALESCE(state, ''), COALESCE(district, ''))
         DO UPDATE SET latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude
         RETURNING id`,
        [m.name, m.state || null, m.district || null, m.latitude ?? null, m.longitude ?? null]
      );
      mandiIdMap.set(m.id, res.rows[0].id);
    }

    // 6. Migrate commodities
    for (const c of data.commodities || []) {
      const res = await client.query(
        `INSERT INTO public.commodities (name, category, unit)
         VALUES ($1, $2, $3)
         ON CONFLICT (name)
         DO UPDATE SET category = EXCLUDED.category, unit = EXCLUDED.unit
         RETURNING id`,
        [c.name, c.category || null, c.unit || 'quintal']
      );
      commodityIdMap.set(c.id, res.rows[0].id);
    }

    // 7. Migrate mandi_prices (batch chunks for speed)
    for (const mp of data.mandi_prices || []) {
      const pgMandiId = mandiIdMap.get(mp.mandi_id);
      const pgCommId = commodityIdMap.get(mp.commodity_id);
      if (!pgMandiId || !pgCommId) continue;

      await client.query(
        `INSERT INTO public.mandi_prices (mandi_id, commodity_id, date, min_price, max_price, modal_price, unit, source)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'agriwise.db')
         ON CONFLICT (mandi_id, commodity_id, date) DO NOTHING`,
        [pgMandiId, pgCommId, mp.date, mp.min_price, mp.max_price, mp.modal_price, mp.unit || 'quintal']
      );
    }

    // 8. Migrate notifications
    for (const n of data.notifications || []) {
      const pgProfileId = profileIdMap.get(n.farmer_id);
      if (!pgProfileId) continue;
      const existing = await client.query(
        'SELECT id FROM public.notifications WHERE farmer_id = $1 AND title = $2 AND created_at = $3',
        [pgProfileId, n.title, n.created_at]
      );
      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO public.notifications (farmer_id, title, message, type, is_read, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [pgProfileId, n.title, n.message || null, n.type || 'info', Boolean(n.is_read), n.created_at]
        );
      }
    }

    // 9. Migrate disease_analyses
    for (const d of data.disease_analyses || []) {
      const pgProfileId = profileIdMap.get(d.farmer_id);
      if (!pgProfileId) continue;
      const pgFieldId = d.field_id ? fieldIdMap.get(d.field_id) || null : null;
      const existing = await client.query(
        'SELECT id FROM public.disease_analyses WHERE farmer_id = $1 AND crop = $2 AND created_at = $3',
        [pgProfileId, d.crop, d.created_at]
      );
      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO public.disease_analyses (
             farmer_id, field_id, crop, predicted_disease, severity,
             symptoms, recommendation, confidence, image_url, status, created_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            pgProfileId,
            pgFieldId,
            d.crop,
            d.predicted_disease || null,
            d.severity || null,
            d.symptoms || null,
            d.recommendation || null,
            d.confidence ?? null,
            d.image_url || null,
            d.status || 'completed',
            d.created_at
          ]
        );
      }
    }

    // 10. Migrate fertilizer_recommendations
    for (const fr of data.fertilizer_recommendations || []) {
      const pgProfileId = profileIdMap.get(fr.farmer_id);
      if (!pgProfileId) continue;
      const pgFieldId = fr.field_id ? fieldIdMap.get(fr.field_id) || null : null;
      const existing = await client.query(
        'SELECT id FROM public.fertilizer_recommendations WHERE farmer_id = $1 AND crop = $2 AND created_at = $3',
        [pgProfileId, fr.crop, fr.created_at]
      );
      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO public.fertilizer_recommendations (
             farmer_id, field_id, crop, soil_type, growth_stage,
             n_recommended, p_recommended, k_recommended, recommendation, status, created_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            pgProfileId,
            pgFieldId,
            fr.crop,
            fr.soil_type || null,
            fr.growth_stage || null,
            fr.nitrogen ?? null,
            fr.phosphorus ?? null,
            fr.potassium ?? null,
            fr.recommendation || null,
            fr.status || 'completed',
            fr.created_at
          ]
        );
      }
    }

    await client.query('COMMIT');
    console.log('Migration from agriwise.db export to PostgreSQL completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await db.pool.end();
  }
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
