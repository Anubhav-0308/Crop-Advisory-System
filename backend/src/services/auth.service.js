const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const env = require('../config/env');
const { verifySha256Crypt } = require('../utils/legacyPassword');

const SALT_ROUNDS = 12;

const createHttpError = (message, status) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const signAuthToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      phone: user.phone
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const registerUser = async (userData) => {
  const { real_email, password, phone, full_name, state, district, village } = userData;

  if (!phone || !password) {
    throw createHttpError('Mobile number and password are required', 400);
  }

  if (password.length < 6) {
    throw createHttpError('Password must be at least 6 characters', 400);
  }

  const normalizedEmail = real_email && real_email.trim() !== '' ? real_email.trim() : null;
  const resolvedName = (full_name || 'Farmer').trim();

  const existingPhone = await db.query('SELECT id FROM public.users WHERE phone = $1', [phone]);
  if (existingPhone.rows.length > 0) {
    throw createHttpError('An account with this mobile number already exists', 409);
  }

  if (normalizedEmail) {
    const existingEmail = await db.query('SELECT id FROM public.users WHERE email = $1', [normalizedEmail]);
    if (existingEmail.rows.length > 0) {
      throw createHttpError('An account with this email already exists', 409);
    }
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const userRes = await client.query(
      `INSERT INTO public.users (name, phone, email, password_hash, role)
       VALUES ($1, $2, $3, $4, 'farmer')
       RETURNING id, name, phone, email, role, is_active, avatar_url, created_at`,
      [resolvedName, phone, normalizedEmail, passwordHash]
    );
    const user = userRes.rows[0];

    const profileRes = await client.query(
      `INSERT INTO public.profiles (user_id, full_name, phone, email, role, state, district, village)
       VALUES ($1, $2, $3, $4, 'farmer', $5, $6, $7)
       RETURNING *`,
      [user.id, resolvedName, phone, normalizedEmail, state || null, district || null, village || null]
    );
    const profile = profileRes.rows[0];

    await client.query(
      `INSERT INTO public.notifications (farmer_id, title, message, type)
       VALUES ($1, $2, $3, 'success')`,
      [
        profile.id,
        'Welcome to AA Farmer!',
        'Your farmer account is ready. Complete your profile and add your fields to get personalized insights.'
      ]
    );

    await client.query('COMMIT');

    return {
      user,
      profile,
      access_token: signAuthToken(user)
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const loginUser = async (phone, password) => {
  if (!phone || !password) {
    throw createHttpError('Mobile number and password are required', 400);
  }

  const userRes = await db.query(
    `SELECT id, name, phone, email, password_hash, role, is_active, avatar_url, created_at
     FROM public.users
     WHERE phone = $1`,
    [phone]
  );

  const user = userRes.rows[0];
  if (!user) {
    throw createHttpError('Invalid mobile number or password', 401);
  }

  if (!user.is_active) {
    throw createHttpError('Account is inactive', 403);
  }

  let passwordValid = false;
  if (user.password_hash.startsWith('$2')) {
    passwordValid = await bcrypt.compare(password, user.password_hash);
  } else if (user.password_hash.startsWith('$5$')) {
    passwordValid = verifySha256Crypt(password, user.password_hash);
    if (passwordValid) {
      // Transparently upgrade legacy sha256-crypt hash to bcrypt
      const newHash = await bcrypt.hash(password, SALT_ROUNDS);
      await db.query('UPDATE public.users SET password_hash = $1 WHERE id = $2', [newHash, user.id]);
    }
  }

  if (!passwordValid) {
    throw createHttpError('Invalid mobile number or password', 401);
  }

  const profile = await getUserProfile(user.id);

  return {
    user,
    profile,
    access_token: signAuthToken(user)
  };
};

const getUserProfile = async (userId) => {
  const result = await db.query('SELECT * FROM public.profiles WHERE user_id = $1', [userId]);
  if (result.rows.length === 0) {
    throw createHttpError('Profile not found', 404);
  }
  return result.rows[0];
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
