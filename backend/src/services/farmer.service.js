const db = require('../config/db');

const ALLOWED_PROFILE_FIELDS = [
  'full_name',
  'phone',
  'email',
  'date_of_birth',
  'gender',
  'state',
  'district',
  'village',
  'land_size',
  'soil_type',
  'primary_crop',
  'irrigation_type'
];

const sanitizeFieldValue = (field, value) => {
  if (value === undefined) return undefined;
  if (value === '' || value === null) {
    if (['date_of_birth', 'land_size', 'email', 'gender', 'state', 'district', 'village', 'soil_type', 'primary_crop', 'irrigation_type'].includes(field)) {
      return null;
    }
  }
  if (field === 'land_size' && value !== null) {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  }
  return value;
};

const getFarmerProfile = async (userId) => {
  const result = await db.query('SELECT * FROM public.profiles WHERE user_id = $1', [userId]);
  if (result.rows.length === 0) {
    const err = new Error('Profile not found');
    err.status = 404;
    throw err;
  }
  return result.rows[0];
};

const updateFarmerProfile = async (userId, updateData) => {
  const setClauses = [];
  const values = [];
  let idx = 1;

  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (updateData[field] !== undefined) {
      const sanitized = sanitizeFieldValue(field, updateData[field]);
      setClauses.push(`${field} = $${idx}`);
      values.push(sanitized);
      idx++;
    }
  }

  if (setClauses.length === 0) {
    return getFarmerProfile(userId);
  }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    values.push(userId);
    const profileRes = await client.query(
      `UPDATE public.profiles
       SET ${setClauses.join(', ')}
       WHERE user_id = $${idx}
       RETURNING *`,
      values
    );

    if (profileRes.rows.length === 0) {
      const err = new Error('Profile not found');
      err.status = 404;
      throw err;
    }

    const userClauses = [];
    const userValues = [];
    let uIdx = 1;
    if (updateData.full_name !== undefined && updateData.full_name !== '') {
      userClauses.push(`name = $${uIdx++}`);
      userValues.push(updateData.full_name);
    }
    if (updateData.phone !== undefined && updateData.phone !== '') {
      userClauses.push(`phone = $${uIdx++}`);
      userValues.push(updateData.phone);
    }
    if (updateData.email !== undefined) {
      userClauses.push(`email = $${uIdx++}`);
      userValues.push(updateData.email === '' ? null : updateData.email);
    }

    if (userClauses.length > 0) {
      userValues.push(userId);
      await client.query(
        `UPDATE public.users SET ${userClauses.join(', ')} WHERE id = $${uIdx}`,
        userValues
      );
    }

    await client.query('COMMIT');
    return profileRes.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const updateFarmerAvatar = async (userId, avatarUrl) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const profileRes = await client.query(
      `UPDATE public.profiles
       SET avatar_url = $1
       WHERE user_id = $2
       RETURNING *`,
      [avatarUrl, userId]
    );

    if (profileRes.rows.length === 0) {
      const err = new Error('Profile not found');
      err.status = 404;
      throw err;
    }

    await client.query('UPDATE public.users SET avatar_url = $1 WHERE id = $2', [avatarUrl, userId]);

    await client.query('COMMIT');
    return profileRes.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getFarmerProfile,
  updateFarmerProfile,
  updateFarmerAvatar
};
