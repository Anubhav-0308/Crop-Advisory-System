const express = require('express');
const weatherController = require('../controllers/weather.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/current', authenticate, weatherController.getCurrentWeather);
router.get('/forecast', authenticate, weatherController.getForecast);

module.exports = router;
