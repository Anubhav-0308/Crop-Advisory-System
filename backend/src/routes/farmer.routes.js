const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const farmerController = require('../controllers/farmer.controller');
const { authenticate } = require('../middleware/auth.middleware');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const router = express.Router();

router.get('/me', authenticate, farmerController.getProfile);
router.put('/me', authenticate, farmerController.updateProfile);
router.post('/me/avatar', authenticate, upload.single('avatar'), farmerController.uploadAvatar);

module.exports = router;
