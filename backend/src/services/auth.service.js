const { supabaseClient, supabaseAdmin } = require('../config/supabase');

const registerUser = async (userData) => {
  const { email, password, phone, full_name, state, district, village } = userData;

  // 1. Create user in Supabase Auth using Admin API to BYPASS rate limits and auto-confirm
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (authError) {
    throw new Error(authError.message);
  }

  const userId = authData.user.id;

  // 2. Create farmer profile in our database using Admin client (bypass RLS for insert)
  const { data: profileData, error: profileError } = await supabaseAdmin
    .from('profiles')
    .insert([{
      user_id: userId,
      phone,
      email: userData.real_email,
      full_name,
      state,
      district,
      village,
      role: 'farmer'
    }])
    .select()
    .single();

  if (profileError) {
    // Rollback could be implemented here (e.g., delete auth user)
    console.error('Profile creation error:', profileError);
    throw new Error('Failed to create user profile');
  }

  // 3. Log the user in to get an active session token since admin.createUser doesn't return one
  const loginData = await loginUser(email, password);

  return {
    user: loginData.user,
    session: loginData.session,
    access_token: loginData.access_token,
    profile: profileData
  };
};

const loginUser = async (email, password) => {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.user,
    session: data.session,
    access_token: data.session.access_token
  };
};

const getUserProfile = async (userId) => {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    throw new Error('Profile not found');
  }

  return data;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
