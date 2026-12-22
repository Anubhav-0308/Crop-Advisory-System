const authService = require('../services/auth.service');

const register = async (req, res, next) => {
  try {
    const { phone, email, password, full_name, name, state, district, village } = req.body;
    const finalName = full_name || name || 'Farmer';

    const result = await authService.registerUser({
      real_email: email,
      password,
      phone,
      full_name: finalName,
      state: state || '',
      district: district || '',
      village: village || ''
    });

    res.status(201).json({
      success: true,
      data: {
        access_token: result.access_token,
        token_type: 'bearer',
        user: {
          id: result.user.id,
          name: result.profile.full_name,
          email: result.profile.email || '',
          phone: result.profile.phone,
          role: result.profile.role,
          avatar_url: result.profile.avatar_url,
          is_active: result.user.is_active,
          created_at: result.profile.created_at
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    const result = await authService.loginUser(phone, password);
    const profile = result.profile;

    res.status(200).json({
      success: true,
      data: {
        access_token: result.access_token,
        token_type: 'bearer',
        user: {
          id: result.user.id,
          name: profile.full_name,
          email: profile.email || '',
          phone: profile.phone,
          role: profile.role,
          avatar_url: profile.avatar_url,
          is_active: result.user.is_active,
          created_at: profile.created_at
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user;
    const profile = await authService.getUserProfile(user.id);

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: profile.full_name,
        email: profile.email || '',
        phone: profile.phone,
        role: profile.role,
        avatar_url: profile.avatar_url,
        is_active: user.is_active,
        created_at: profile.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser
};
