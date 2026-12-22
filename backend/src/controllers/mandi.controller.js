const mandiService = require('../services/mandi.service');

const getPrices = async (req, res, next) => {
  try {
    const filters = {
      commodity_id: req.query.commodity_id,
      commodity: req.query.commodity,
      mandi_id: req.query.mandi_id,
      state: req.query.state,
      district: req.query.district,
      mandi: req.query.mandi,
      from_date: req.query.from_date,
      to_date: req.query.to_date,
      limit: parseInt(req.query.limit, 10) || 50
    };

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

const getHistory = async (req, res, next) => {
  try {
    const history = await mandiService.getHistory({
      commodity_id: req.query.commodity_id,
      mandi_id: req.query.mandi_id,
      days: req.query.days
    });
    res.status(200).json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

const getPrediction = async (req, res, next) => {
  try {
    const prediction = await mandiService.getPrediction({
      commodity_id: req.query.commodity_id,
      mandi_id: req.query.mandi_id
    });
    res.status(200).json({ success: true, data: prediction });
  } catch (error) {
    next(error);
  }
};

const calculateOpportunity = async (req, res, next) => {
  try {
    const result = await mandiService.calculateOpportunity(req.body);
    res.status(200).json({ success: true, data: result });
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
  getHistory,
  getPrediction,
  calculateOpportunity,
  syncMandiData
};
