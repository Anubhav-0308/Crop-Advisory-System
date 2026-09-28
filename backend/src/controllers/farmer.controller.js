const farmerService = require('../services/farmer.service');

const getProfile = async (req, res, next) => {
  try {
    const profile = await farmerService.getFarmerProfile(req.user.id);
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await farmerService.updateFarmerProfile(req.user.id, req.body);
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    // Construct the avatar URL path (served statically via /uploads/...)
    const avatarUrl = `/uploads/${req.file.filename}`;
    
    // Update the DB
    const profile = await farmerService.updateFarmerAvatar(req.user.id, avatarUrl);
    
    res.status(200).json({ success: true, data: { avatar_url: avatarUrl } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar
};
