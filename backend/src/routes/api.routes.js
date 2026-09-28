const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// Fields
router.get('/fields', authenticate, async (req, res, next) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('user_id', req.user.id).single();
    const { data, error } = await supabaseAdmin.from('fields').select('*').eq('farmer_id', profile.id);
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) { next(error); }
});

router.post('/fields', authenticate, async (req, res, next) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('user_id', req.user.id).single();
    const { data, error } = await supabaseAdmin.from('fields').insert([{ ...req.body, farmer_id: profile.id }]).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) { next(error); }
});

// Notifications
router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('user_id', req.user.id).single();
    const { data, error } = await supabaseAdmin.from('notifications').select('*').eq('farmer_id', profile.id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) { next(error); }
});

// Schemes
router.get('/schemes', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin.from('schemes').select('*').eq('is_active', true);
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) { next(error); }
});

// Mock AI 
router.post('/disease/analyze', authenticate, (req, res) => {
  res.json({ success: true, data: { predicted_disease: 'Leaf Blight', confidence: 92, recommendation: 'Apply fungicide' } });
});

router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('id, full_name').eq('user_id', req.user.id).single();
    
    // Safety check in case profile is missing
    if (!profile) {
       return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const { count: fieldCount } = await supabaseAdmin.from('fields').select('id', { count: 'exact' }).eq('farmer_id', profile.id);
    const { count: notifCount } = await supabaseAdmin.from('notifications').select('id', { count: 'exact' }).eq('farmer_id', profile.id).eq('is_read', false);
    
    res.json({
      success: true,
      data: {
        farmer_name: profile.full_name || 'Farmer',
        total_fields: fieldCount || 0,
        active_fields: fieldCount || 0,
        total_land_acres: 0,
        current_crops: [],
        available_schemes: 0,
        weather: {
           location: 'Local',
           temperature: 25,
           condition: 'Sunny',
           feels_like: 26,
           humidity: 60,
           wind_speed: 10,
           rainfall: 0,
           uv_index: 5
        },
        latest_prices: [],
        recent_disease_analyses: [],
        recent_notifications: [],
        unread_notifications: notifCount || 0,
      }
    });
  } catch (error) { next(error); }
});

module.exports = router;
