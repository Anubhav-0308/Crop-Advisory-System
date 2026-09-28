const mandiService = require('../services/mandi.service');

const getPrices = async (req, res, next) => {
  try {
    const filters = {
      commodity: req.query.commodity,
      state: req.query.state,
      district: req.query.district,
      mandi: req.query.mandi,
      limit: parseInt(req.query.limit) || 50
    };
    
    // Check if we need to sync first (if real-time is requested or DB is empty)
    // For simplicity, we just fetch from our DB which should be synced periodically
    const prices = await mandiService.getPricesFromDB(filters);
    
    res.status(200).json({ success: true, data: prices });
  } catch (error) {
    next(error);
  }
};

const getCommodities = async (req, res, next) => {
  try {
    const commodities = await mandiService.getCommodities();
    res.status(200).json({ success: true, data: commodities });
  } catch (error) {
    next(error);
  }
};

const getMandis = async (req, res, next) => {
  try {
    const mandis = await mandiService.getMandis(req.query.state);
    res.status(200).json({ success: true, data: mandis });
  } catch (error) {
    next(error);
  }
};

const syncMandiData = async (req, res, next) => {
  try {
    const result = await mandiService.syncFromDataGov();
    res.status(200).json({ success: true, message: 'Sync complete', data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPrices,
  getCommodities,
  getMandis,
  syncMandiData
};
