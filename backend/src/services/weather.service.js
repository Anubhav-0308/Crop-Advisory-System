const axios = require('axios');
const env = require('../config/env');

const getCurrentWeather = async ({ location, lat, lon }) => {
  try {
    let url = '';
    if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${env.weatherApiKey}`;
    } else {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=${env.weatherApiKey}`;
    }

    const response = await axios.get(url);
    const data = response.data;

    // Normalize response to our application standard
    return {
      location: data.name,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed * 3.6, // convert m/s to km/h
      rainfall: data.rain ? data.rain['1h'] : 0,
      condition: data.weather[0].main,
      description: data.weather[0].description,
      icon: data.weather[0].icon
    };
  } catch (error) {
    console.error('Weather API error:', error.response?.data || error.message);
    throw new Error('Weather service is temporarily unavailable.');
  }
};

const getForecast = async ({ location, lat, lon }) => {
  try {
    let url = '';
    if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${env.weatherApiKey}`;
    } else {
      url = `https://api.openweathermap.org/data/2.5/forecast?q=${location}&units=metric&appid=${env.weatherApiKey}`;
    }

    const response = await axios.get(url);
    
    // Group forecast by day and get daily averages/extremes
    const dailyForecasts = {};
    
    response.data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date: date,
          temp_min: item.main.temp_min,
          temp_max: item.main.temp_max,
          humidity: item.main.humidity,
          rainfall: item.rain ? item.rain['3h'] : 0,
          condition: item.weather[0].main,
          count: 1
        };
      } else {
        dailyForecasts[date].temp_min = Math.min(dailyForecasts[date].temp_min, item.main.temp_min);
        dailyForecasts[date].temp_max = Math.max(dailyForecasts[date].temp_max, item.main.temp_max);
        dailyForecasts[date].humidity += item.main.humidity;
        dailyForecasts[date].rainfall += (item.rain ? item.rain['3h'] : 0);
        dailyForecasts[date].count += 1;
      }
    });

    // Format output
    return Object.values(dailyForecasts).slice(0, 5).map(day => ({
      date: day.date,
      day: new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' }),
      high: Math.round(day.temp_max),
      low: Math.round(day.temp_min),
      condition: day.condition,
      humidity: Math.round(day.humidity / day.count),
      rainfall: Number(day.rainfall.toFixed(1))
    }));

  } catch (error) {
    console.error('Weather Forecast API error:', error.response?.data || error.message);
    throw new Error('Weather forecast is temporarily unavailable.');
  }
};

module.exports = {
  getCurrentWeather,
  getForecast
};
