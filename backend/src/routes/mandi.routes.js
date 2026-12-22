const express = require('express');
const mandiController = require('../controllers/mandi.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/prices', authenticate, mandiController.getPrices);
router.get('/commodities', authenticate, mandiController.getCommodities);
router.get('/mandis', authenticate, mandiController.getMandis);
router.get('/history', authenticate, mandiController.getHistory);
router.get('/predictions', authenticate, mandiController.getPrediction);
router.post('/opportunity', authenticate, mandiController.calculateOpportunity);
router.post('/sync', authenticate, requireAdmin, mandiController.syncMandiData);

module.exports = router;
