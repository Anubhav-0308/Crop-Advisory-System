const weatherService = require('../services/weather.service');

const getCurrentWeather = async (req, res, next) => {
  try {
    const { location, lat, lon } = req.query;
    const weather = await weatherService.getCurrentWeather({ location, lat, lon });
    res.status(200).json({ success: true, data: weather });
  } catch (error) {
    next(error);
  }
};

const getForecast = async (req, res, next) => {
  try {
    const { location, lat, lon } = req.query;
    const forecast = await weatherService.getForecast({ location, lat, lon });
    res.status(200).json({ success: true, data: forecast });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCurrentWeather,
  getForecast
};
