const { supabaseClient } = require('../config/supabase');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const { data, error } = await supabaseClient.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ success: false, message: 'Invalid token or session expired' });
    }

    req.user = data.user;
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error during authentication' });
  }
};

module.exports = { authenticate };
