const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload || !payload.sub) {
      return res.status(401).json({ success: false, message: 'Invalid token or session expired' });
    }

    const result = await db.query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.is_active, u.avatar_url, u.created_at,
              p.id AS profile_id
       FROM public.users u
       LEFT JOIN public.profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [payload.sub]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token or session expired' });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid token or session expired' });
    }
    return next(error);
  }
};

const requireAdmin = (req, res, next) => {
  const adminSecret = req.headers['x-admin-secret'];
  if (process.env.ADMIN_SECRET && adminSecret && adminSecret === process.env.ADMIN_SECRET) {
    return next();
  }

  if (req.user && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({ success: false, message: 'Forbidden: Admin access required' });
};

module.exports = { authenticate, requireAdmin };
