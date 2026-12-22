const axios = require('axios');
const env = require('../config/env');
const db = require('../config/db');

const DATA_GOV_ENDPOINT = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

const toRad = (deg) => (deg * Math.PI) / 180;

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const syncFromDataGov = async () => {
  if (!env.mandiApiKey) {
    throw new Error('DATA_GOV_API_KEY is not configured in .env');
  }

  const url = `${DATA_GOV_ENDPOINT}?api-key=${env.mandiApiKey}&format=json&limit=100`;
  const response = await axios.get(url, { timeout: 8000 });
  const records = response.data?.records;

  if (!Array.isArray(records)) {
    throw new Error('Invalid response from data.gov.in');
  }

  const client = await db.getClient();
  let syncedCount = 0;

  try {
    await client.query('BEGIN');

    for (const record of records) {
      const { state, district, market, commodity, min_price, max_price, modal_price, arrival_date } = record;
      if (!market || !commodity || !arrival_date) continue;

      const mandiRes = await client.query(
        `INSERT INTO public.mandis (name, state, district)
         VALUES ($1, $2, $3)
         ON CONFLICT (name, COALESCE(state, ''), COALESCE(district, ''))
         DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [market, state || '', district || '']
      );
      const mandiId = mandiRes.rows[0].id;

      const commRes = await client.query(
        `INSERT INTO public.commodities (name, category, unit)
         VALUES ($1, 'General', 'quintal')
         ON CONFLICT (name)
         DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [commodity]
      );
      const commodityId = commRes.rows[0].id;

      const parts = arrival_date.split('/');
      const dateStr = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : new Date().toISOString().split('T')[0];

      await client.query(
        `INSERT INTO public.mandi_prices (mandi_id, commodity_id, date, min_price, max_price, modal_price, unit, source)
         VALUES ($1, $2, $3, $4, $5, $6, 'quintal', 'data.gov.in')
         ON CONFLICT (mandi_id, commodity_id, date)
         DO UPDATE SET
           min_price = EXCLUDED.min_price,
           max_price = EXCLUDED.max_price,
           modal_price = EXCLUDED.modal_price,
           source = EXCLUDED.source`,
        [mandiId, commodityId, dateStr, parseFloat(min_price) || 0, parseFloat(max_price) || 0, parseFloat(modal_price) || 0]
      );

      syncedCount++;
    }

    await client.query('COMMIT');
    return { synced: syncedCount, total: records.length };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const getPricesFromDB = async (filters = {}) => {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (filters.commodity_id) {
    conditions.push(`mp.commodity_id = $${idx++}`);
    params.push(filters.commodity_id);
  }
  if (filters.commodity) {
    conditions.push(`c.name ILIKE $${idx++}`);
    params.push(`%${filters.commodity}%`);
  }
  if (filters.mandi_id) {
    conditions.push(`mp.mandi_id = $${idx++}`);
    params.push(filters.mandi_id);
  }
  if (filters.mandi) {
    conditions.push(`m.name ILIKE $${idx++}`);
    params.push(`%${filters.mandi}%`);
  }
  if (filters.state) {
    conditions.push(`LOWER(m.state) = LOWER($${idx++})`);
    params.push(filters.state);
  }
  if (filters.district) {
    conditions.push(`LOWER(m.district) = LOWER($${idx++})`);
    params.push(filters.district);
  }
  if (filters.from_date) {
    conditions.push(`mp.date >= $${idx++}`);
    params.push(filters.from_date);
  }
  if (filters.to_date) {
    conditions.push(`mp.date <= $${idx++}`);
    params.push(filters.to_date);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = parseInt(filters.limit, 10) || 50;
  params.push(limit);

  // When no explicit date filter is requested, return the latest date per (mandi, commodity)
  const sql =
    !filters.from_date && !filters.to_date
      ? `SELECT * FROM (
           SELECT DISTINCT ON (mp.mandi_id, mp.commodity_id)
             mp.id,
             mp.mandi_id,
             m.name AS mandi_name,
             m.state,
             m.district,
             mp.commodity_id,
             c.name AS commodity_name,
             mp.date,
             mp.min_price,
             mp.max_price,
             mp.modal_price,
             mp.unit
           FROM public.mandi_prices mp
           JOIN public.mandis m ON m.id = mp.mandi_id
           JOIN public.commodities c ON c.id = mp.commodity_id
           ${whereClause}
           ORDER BY mp.mandi_id, mp.commodity_id, mp.date DESC
         ) latest
         ORDER BY latest.date DESC, latest.commodity_name ASC, latest.mandi_name ASC
         LIMIT $${idx}`
      : `SELECT
           mp.id,
           mp.mandi_id,
           m.name AS mandi_name,
           m.state,
           m.district,
           mp.commodity_id,
           c.name AS commodity_name,
           mp.date,
           mp.min_price,
           mp.max_price,
           mp.modal_price,
           mp.unit
         FROM public.mandi_prices mp
         JOIN public.mandis m ON m.id = mp.mandi_id
         JOIN public.commodities c ON c.id = mp.commodity_id
         ${whereClause}
         ORDER BY mp.date DESC, c.name ASC, m.name ASC
         LIMIT $${idx}`;

  const result = await db.query(sql, params);
  return result.rows;
};

const getCommodities = async () => {
  const result = await db.query('SELECT id, name, category, unit FROM public.commodities ORDER BY name ASC');
  return result.rows;
};

const getMandis = async (stateFilter) => {
  if (stateFilter) {
    const result = await db.query(
      'SELECT id, name, state, district, latitude, longitude FROM public.mandis WHERE LOWER(state) = LOWER($1) ORDER BY name ASC',
      [stateFilter]
    );
    return result.rows;
  }
  const result = await db.query(
    'SELECT id, name, state, district, latitude, longitude FROM public.mandis ORDER BY name ASC'
  );
  return result.rows;
};

const getHistory = async ({ commodity_id, mandi_id, days = 30 }) => {
  const maxDays = parseInt(days, 10) || 30;
  const result = await db.query(
    `SELECT
       mp.id,
       mp.mandi_id,
       m.name AS mandi_name,
       m.state,
       m.district,
       mp.commodity_id,
       c.name AS commodity_name,
       mp.date,
       mp.min_price,
       mp.max_price,
       mp.modal_price,
       mp.unit
     FROM public.mandi_prices mp
     JOIN public.mandis m ON m.id = mp.mandi_id
     JOIN public.commodities c ON c.id = mp.commodity_id
     WHERE mp.commodity_id = $1 AND mp.mandi_id = $2
     ORDER BY mp.date DESC
     LIMIT $3`,
    [commodity_id, mandi_id, maxDays]
  );
  return result.rows;
};

const getPrediction = async ({ commodity_id, mandi_id }) => {
  const history = await getHistory({ commodity_id, mandi_id, days: 14 });
  if (history.length === 0) {
    const err = new Error('Market price history not found for selected commodity and mandi');
    err.status = 404;
    throw err;
  }

  const recentSlice = history.slice(0, Math.min(7, history.length));
  const recentAvg = recentSlice.reduce((sum, p) => sum + p.modal_price, 0) / recentSlice.length;
  const olderSlice = history.slice(7, 14);
  const olderAvg =
    olderSlice.length > 0
      ? olderSlice.reduce((sum, p) => sum + p.modal_price, 0) / olderSlice.length
      : recentAvg;

  const rawPercent = olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 1.5;
  const trendPercent = Number(rawPercent.toFixed(2));
  const trend = trendPercent > 0.5 ? 'up' : trendPercent < -0.5 ? 'down' : 'stable';
  const predictedPrice = Math.round(history[0].modal_price * (1 + trendPercent / 100));

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 7);

  return {
    commodity_id,
    commodity_name: history[0].commodity_name,
    mandi_id,
    mandi_name: history[0].mandi_name,
    prediction_date: targetDate.toISOString().split('T')[0],
    predicted_price: predictedPrice,
    confidence: 0.84,
    trend,
    trend_percent: trendPercent
  };
};

const calculateOpportunity = async ({ commodity_id, quantity_quintals, origin_lat, origin_lon }) => {
  const qty = Number(quantity_quintals);
  const lat = Number(origin_lat);
  const lon = Number(origin_lon);

  if (!commodity_id || !qty || qty <= 0 || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    const err = new Error('Valid commodity, quantity, and origin coordinates are required');
    err.status = 400;
    throw err;
  }

  const commRes = await db.query('SELECT id, name FROM public.commodities WHERE id = $1', [commodity_id]);
  if (commRes.rows.length === 0) {
    const err = new Error('Commodity not found');
    err.status = 404;
    throw err;
  }
  const commodity = commRes.rows[0];

  const mandiPricesRes = await db.query(
    `SELECT DISTINCT ON (m.id)
       m.id AS mandi_id,
       m.name AS mandi_name,
       m.state,
       m.district,
       m.latitude,
       m.longitude,
       mp.modal_price
     FROM public.mandis m
     LEFT JOIN public.mandi_prices mp
       ON mp.mandi_id = m.id AND mp.commodity_id = $1
     ORDER BY m.id, mp.date DESC NULLS LAST`,
    [commodity_id]
  );

  const opportunities = mandiPricesRes.rows
    .filter((row) => row.modal_price !== null)
    .map((row) => {
      const hasCoords = row.latitude !== null && row.longitude !== null;
      const distanceKm = hasCoords ? Math.round(haversineKm(lat, lon, row.latitude, row.longitude)) : 50;
      const modalPrice = Number(row.modal_price);
      const estimatedRevenue = Math.round(modalPrice * qty);
      const transportCost = Math.round(distanceKm * qty * 0.45 + 300);
      const netRevenue = estimatedRevenue - transportCost;

      return {
        mandi_id: row.mandi_id,
        mandi_name: row.mandi_name,
        state: row.state,
        district: row.district,
        modal_price: modalPrice,
        estimated_revenue: estimatedRevenue,
        transport_cost: transportCost,
        net_revenue: netRevenue,
        distance_km: distanceKm,
        is_recommended: false
      };
    })
    .sort((a, b) => b.net_revenue - a.net_revenue);

  if (opportunities.length > 0) {
    opportunities[0].is_recommended = true;
  }

  const best = opportunities[0];
  return {
    commodity_name: commodity.name,
    quantity_quintals: qty,
    opportunities,
    recommended_mandi: best ? best.mandi_name : '',
    recommendation_reason: best
      ? `${best.mandi_name} (${best.state}) yields the highest net return of ₹${best.net_revenue.toLocaleString('en-IN')} at ₹${best.modal_price}/quintal after ₹${best.transport_cost.toLocaleString('en-IN')} estimated transport (${best.distance_km} km).`
      : 'No mandi prices available for this commodity.'
  };
};

module.exports = {
  syncFromDataGov,
  getPricesFromDB,
  getCommodities,
  getMandis,
  getHistory,
  getPrediction,
  calculateOpportunity
};
