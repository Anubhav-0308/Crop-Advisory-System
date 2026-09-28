const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
  throw new Error('Missing Supabase credentials');
}

// For backend admin operations (bypassing RLS)
const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// For operations acting as a generic client (if needed)
const supabaseClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

module.exports = {
  supabaseAdmin,
  supabaseClient
};
