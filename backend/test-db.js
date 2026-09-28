const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;

if (!url || !key) {
  console.log("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  try {
    // try to fetch from a generic or known table, or just check the connection
    const { data, error } = await supabase.from('farmers').select('id').limit(1);
    if (error) {
       console.error("Database error (maybe table doesn't exist, but we connected):", error.message);
    } else {
       console.log("Successfully connected to Supabase Database!");
    }
  } catch (err) {
    console.error("Failed to connect to Supabase:", err.message);
  }
}

testConnection();
