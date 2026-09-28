const { supabaseAdmin } = require('../config/supabase');

const getFarmerProfile = async (userId) => {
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

const updateFarmerProfile = async (userId, updateData) => {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(updateData)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new Error('Failed to update profile');
  }

  return data;
};

const updateFarmerAvatar = async (userId, avatarUrl) => {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new Error('Failed to update avatar');
  }

  return data;
};

module.exports = {
  getFarmerProfile,
  updateFarmerProfile,
  updateFarmerAvatar
};
