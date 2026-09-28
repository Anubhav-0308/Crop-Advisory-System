const express = require('express');
const mandiController = require('../controllers/mandi.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/prices', authenticate, mandiController.getPrices);
router.get('/commodities', authenticate, mandiController.getCommodities);
router.get('/mandis', authenticate, mandiController.getMandis);
router.post('/sync', authenticate, mandiController.syncMandiData); // Admin or cron job

module.exports = router;
