const axios = require('axios');
const env = require('../config/env');

const CONDITION_ICONS = {
  clear: '☀️',
  sunny: '☀️',
  clouds: '⛅',
  cloudy: '☁️',
  rain: '🌧️',
  drizzle: '🌦️',
  thunderstorm: '⛈️',
  mist: '🌫️',
  fog: '🌫️',
  haze: '🌫️'
};

const conditionToIcon = (condition = '') => {
  const key = condition.toLowerCase();
  for (const [term, emoji] of Object.entries(CONDITION_ICONS)) {
    if (key.includes(term)) return emoji;
  }
  return '🌤️';
};

const degreeToCardinal = (deg) => {
  if (deg === undefined || deg === null) return 'NW';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
};

const buildFallbackWeather = (location = 'Punjab') => {
  const baseTemps = {
    punjab: 24,
    delhi: 26,
    maharashtra: 29,
    gujarat: 30,
    rajasthan: 32,
    'andhra pradesh': 31
  };
  const baseTemp = baseTemps[String(location).toLowerCase()] || 26;
  const conditions = ['Sunny', 'Partly Cloudy', 'Clear', 'Light Rain', 'Partly Cloudy'];

  const forecast = Array.from({ length: 5 }, (_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() + idx);
    const cond = conditions[idx % conditions.length];
    return {
      date: date.toISOString().split('T')[0],
      min_temp: baseTemp - 6 + (idx % 2),
      max_temp: baseTemp + 4 - (idx % 3),
      condition: cond,
      icon: conditionToIcon(cond),
      rainfall: cond.includes('Rain') ? 4.2 : 0,
      humidity: cond.includes('Rain') ? 74 : 54 + idx * 3
    };
  });

  return {
    location,
    temperature: baseTemp,
    feels_like: baseTemp + 1,
    condition: 'Partly Cloudy',
    icon: '⛅',
    humidity: 58,
    rainfall: 0,
    wind_speed: 12,
    wind_direction: 'NW',
    uv_index: 5,
    visibility: 10,
    forecast
  };
};

const formatForecastList = (list) => {
  const daily = {};

  list.forEach((item) => {
    const date = item.dt_txt.split(' ')[0];
    const condition = item.weather?.[0]?.main || 'Clear';
    if (!daily[date]) {
      daily[date] = {
        date,
        min_temp: item.main.temp_min,
        max_temp: item.main.temp_max,
        humidity: item.main.humidity,
        rainfall: item.rain ? item.rain['3h'] || 0 : 0,
        condition,
        count: 1
      };
    } else {
      daily[date].min_temp = Math.min(daily[date].min_temp, item.main.temp_min);
      daily[date].max_temp = Math.max(daily[date].max_temp, item.main.temp_max);
      daily[date].humidity += item.main.humidity;
      daily[date].rainfall += item.rain ? item.rain['3h'] || 0 : 0;
      daily[date].count += 1;
    }
  });

  return Object.values(daily)
    .slice(0, 5)
    .map((day) => ({
      date: day.date,
      min_temp: Math.round(day.min_temp),
      max_temp: Math.round(day.max_temp),
      condition: day.condition,
      icon: conditionToIcon(day.condition),
      humidity: Math.round(day.humidity / day.count),
      rainfall: Number(day.rainfall.toFixed(1))
    }));
};

const getCurrentWeather = async ({ location, lat, lon }) => {
  const queryLocation = location || 'Punjab';

  if (!env.weatherApiKey) {
    return buildFallbackWeather(queryLocation);
  }

  try {
    const params =
      lat && lon
        ? `lat=${lat}&lon=${lon}&units=metric&appid=${env.weatherApiKey}`
        : `q=${encodeURIComponent(queryLocation)}&units=metric&appid=${env.weatherApiKey}`;

    const [currentRes, forecastRes] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather?${params}`, { timeout: 4000 }),
      axios.get(`https://api.openweathermap.org/data/2.5/forecast?${params}`, { timeout: 4000 })
    ]);

    const data = currentRes.data;
    const condition = data.weather?.[0]?.main || 'Clear';

    return {
      location: data.name || queryLocation,
      temperature: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      condition,
      icon: conditionToIcon(condition),
      humidity: data.main.humidity,
      wind_speed: Math.round((data.wind?.speed || 0) * 3.6),
      wind_direction: degreeToCardinal(data.wind?.deg),
      rainfall: data.rain ? data.rain['1h'] || 0 : 0,
      uv_index: 5,
      visibility: Math.round((data.visibility || 10000) / 1000),
      forecast: formatForecastList(forecastRes.data?.list || [])
    };
  } catch (error) {
    return buildFallbackWeather(queryLocation);
  }
};

const getForecast = async ({ location, lat, lon }) => {
  const weather = await getCurrentWeather({ location, lat, lon });
  return weather.forecast || [];
};

module.exports = {
  getCurrentWeather,
  getForecast
};
