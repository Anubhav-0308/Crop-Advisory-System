const axios = require('axios');
const env = require('../config/env');
const { supabaseAdmin } = require('../config/supabase');

const DATA_GOV_ENDPOINT = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

const syncFromDataGov = async () => {
  try {
    // Fetch from real API (limit 100 for testing, can be adjusted)
    const url = `${DATA_GOV_ENDPOINT}?api-key=${env.mandiApiKey}&format=json&limit=100`;
    const response = await axios.get(url);
    
    if (!response.data || !response.data.records) {
      throw new Error('Invalid response from data.gov.in');
    }

    const records = response.data.records;
    let syncedCount = 0;

    for (const record of records) {
      const { state, district, market, commodity, min_price, max_price, modal_price, arrival_date } = record;

      // 1. Find or create Mandi
      let { data: mandiData } = await supabaseAdmin
        .from('mandis')
        .select('id')
        .eq('name', market)
        .eq('state', state)
        .eq('district', district)
        .single();
        
      if (!mandiData) {
        const { data: newMandi } = await supabaseAdmin
          .from('mandis')
          .insert([{ name: market, state, district }])
          .select('id')
          .single();
        mandiData = newMandi;
      }

      // 2. Find or create Commodity
      let { data: commodityData } = await supabaseAdmin
        .from('commodities')
        .select('id')
        .eq('name', commodity)
        .single();
        
      if (!commodityData) {
        const { data: newCommodity } = await supabaseAdmin
          .from('commodities')
          .insert([{ name: commodity, category: 'General' }])
          .select('id')
          .single();
        commodityData = newCommodity;
      }

      // 3. Upsert Price
      // Convert arrival_date (DD/MM/YYYY) to YYYY-MM-DD
      const parts = arrival_date.split('/');
      const dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;

      if (mandiData && commodityData) {
        const { error } = await supabaseAdmin
          .from('mandi_prices')
          .upsert([{
            mandi_id: mandiData.id,
            commodity_id: commodityData.id,
            date: dateStr,
            min_price: parseFloat(min_price) || 0,
            max_price: parseFloat(max_price) || 0,
            modal_price: parseFloat(modal_price) || 0,
            unit: 'quintal',
            source: 'data.gov.in'
          }], { onConflict: 'mandi_id,commodity_id,date' });

        if (!error) syncedCount++;
      }
    }

    return { synced: syncedCount, total: records.length };
  } catch (error) {
    console.error('Mandi Sync Error:', error);
    throw new Error('Unable to sync mandi prices.');
  }
};

const getPricesFromDB = async (filters) => {
  let query = supabaseAdmin
    .from('mandi_prices')
    .select(`
      id, date, min_price, max_price, modal_price, unit,
      mandis ( name, state, district ),
      commodities ( name, category )
    `)
    .order('date', { ascending: false })
    .limit(filters.limit);

  // Apply filters via post-processing or joined filtering depending on Supabase capabilities
  // For simplicity here, we return all recent and map to frontend format
  const { data, error } = await query;
  
  if (error) {
    console.error(error);
    throw new Error('Failed to fetch prices from DB');
  }

  // Format to match old FastAPI response format for frontend compatibility
  return data.map(item => ({
    id: item.id,
    mandi_name: item.mandis.name,
    commodity: item.commodities.name,
    state: item.mandis.state,
    district: item.mandis.district,
    min_price: item.min_price,
    max_price: item.max_price,
    modal_price: item.modal_price,
    arrival_date: item.date
  }));
};

const getCommodities = async () => {
  const { data, error } = await supabaseAdmin.from('commodities').select('name').order('name');
  if (error) throw new Error('Failed to fetch commodities');
  return data.map(c => c.name);
};

const getMandis = async (stateFilter) => {
  let query = supabaseAdmin.from('mandis').select('name, state, district').order('name');
  if (stateFilter) query = query.eq('state', stateFilter);
  const { data, error } = await query;
  if (error) throw new Error('Failed to fetch mandis');
  return data;
};

module.exports = {
  syncFromDataGov,
  getPricesFromDB,
  getCommodities,
  getMandis
};
