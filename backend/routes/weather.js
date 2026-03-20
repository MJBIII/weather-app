const express = require('express');
const router = express.Router();
const axios = require('axios');

const OWM_BASE = 'https://api.openweathermap.org';
const GEO_BASE = 'https://nominatim.openstreetmap.org';

async function resolveLocation(locationInput) {
  try {
    const coordMatch = locationInput.match(/^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lon = parseFloat(coordMatch[2]);
      const res = await axios.get(`${GEO_BASE}/reverse`, {
        params: { lat, lon, format: 'json' },
        headers: { 'User-Agent': 'WeatherApp-MelvinBryant/1.0' }
      });
      const display = res.data?.display_name?.split(',').slice(0, 2).join(',') || `${lat}, ${lon}`;
      return { lat, lon, displayName: display };
    }

    const res = await axios.get(`${GEO_BASE}/search`, {
      params: { q: locationInput, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'WeatherApp-MelvinBryant/1.0' }
    });

    if (!res.data || res.data.length === 0) {
      throw new Error(`Location "${locationInput}" not found. Try a different city name, zip code, or coordinates.`);
    }

    const place = res.data[0];
    return {
      lat: parseFloat(place.lat),
      lon: parseFloat(place.lon),
      displayName: place.display_name.split(',').slice(0, 2).join(',').trim()
    };
  } catch (err) {
    if (err.message.includes('not found')) throw err;
    throw new Error('Location lookup failed. Please check your input and try again.');
  }
}

// GET /api/weather/current?location=...
router.get('/current', async (req, res) => {
  const { location } = req.query;
  const apiKey = process.env.OWM_API_KEY;

  if (!location) return res.status(400).json({ error: 'Location is required.' });
  if (!apiKey) return res.status(500).json({ error: 'Weather API key not configured on server.' });

  try {
    const { lat, lon, displayName } = await resolveLocation(location);

    const weatherRes = await axios.get(`${OWM_BASE}/data/2.5/weather`, {
      params: { lat, lon, appid: apiKey, units: 'imperial' }
    });

    const data = weatherRes.data;
    res.json({
      location: displayName,
      lat,
      lon,
      temperature: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      temp_min: Math.round(data.main.temp_min),
      temp_max: Math.round(data.main.temp_max),
      humidity: data.main.humidity,
      wind_speed: Math.round(data.wind.speed),
      wind_direction: data.wind.deg,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      visibility: data.visibility,
      pressure: data.main.pressure,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      timezone: data.timezone,
      raw: data
    });
  } catch (err) {
    const status = err.response?.status || 400;
    res.status(status).json({ error: err.message || 'Failed to fetch weather.' });
  }
});

// GET /api/weather/forecast?location=...
router.get('/forecast', async (req, res) => {
  const { location } = req.query;
  const apiKey = process.env.OWM_API_KEY;

  if (!location) return res.status(400).json({ error: 'Location is required.' });
  if (!apiKey) return res.status(500).json({ error: 'Weather API key not configured.' });

  try {
    const { lat, lon, displayName } = await resolveLocation(location);

    const forecastRes = await axios.get(`${OWM_BASE}/data/2.5/forecast`, {
      params: { lat, lon, appid: apiKey, units: 'imperial' }
    });

    const dailyMap = {};
    forecastRes.data.list.forEach(entry => {
      const date = entry.dt_txt.split(' ')[0];
      if (!dailyMap[date]) {
        dailyMap[date] = { date, temps: [], descriptions: [], icons: [], humidity: [], wind: [] };
      }
      dailyMap[date].temps.push(entry.main.temp);
      dailyMap[date].descriptions.push(entry.weather[0].description);
      dailyMap[date].icons.push(entry.weather[0].icon);
      dailyMap[date].humidity.push(entry.main.humidity);
      dailyMap[date].wind.push(entry.wind.speed);
    });

    const forecast = Object.values(dailyMap).slice(0, 5).map(day => ({
      date: day.date,
      temp_min: Math.round(Math.min(...day.temps)),
      temp_max: Math.round(Math.max(...day.temps)),
      temp_avg: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
      description: day.descriptions[Math.floor(day.descriptions.length / 2)],
      icon: day.icons[Math.floor(day.icons.length / 2)],
      humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
      wind_speed: Math.round(day.wind.reduce((a, b) => a + b, 0) / day.wind.length)
    }));

    res.json({ location: displayName, lat, lon, forecast });
  } catch (err) {
    const status = err.response?.status || 400;
    res.status(status).json({ error: err.message || 'Failed to fetch forecast.' });
  }
});

// GET /api/weather/resolve?location=...
router.get('/resolve', async (req, res) => {
  const { location } = req.query;
  if (!location) return res.status(400).json({ error: 'Location required.' });
  try {
    const result = await resolveLocation(location);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
module.exports.resolveLocation = resolveLocation;