const express = require('express');
const router = express.Router();
const db = require('../db/database');
const axios = require('axios');
const { resolveLocation } = require('./weather');

function isValidDate(str) {
  if (!str) return true;
  const d = new Date(str);
  return !isNaN(d.getTime());
}

// CREATE
router.post('/', async (req, res) => {
  const { location, date_from, date_to } = req.body;
  if (!location) return res.status(400).json({ error: 'Location is required.' });
  if (date_from && !isValidDate(date_from)) return res.status(400).json({ error: 'Invalid date_from format. Use YYYY-MM-DD.' });
  if (date_to && !isValidDate(date_to)) return res.status(400).json({ error: 'Invalid date_to format. Use YYYY-MM-DD.' });
  if (date_from && date_to && new Date(date_from) > new Date(date_to)) return res.status(400).json({ error: 'date_from must be before or equal to date_to.' });

  const apiKey = process.env.OWM_API_KEY;
  try {
    const { lat, lon, displayName } = await resolveLocation(location);
    let weatherData = null;
    let temps = null;

    if (apiKey) {
      try {
        const forecastRes = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
          params: { lat, lon, appid: apiKey, units: 'imperial' }
        });
        const entries = forecastRes.data.list;
        const relevant = date_from ? entries.filter(e => {
          const d = e.dt_txt.split(' ')[0];
          return (!date_from || d >= date_from) && (!date_to || d <= date_to);
        }) : entries;
        const allTemps = (relevant.length ? relevant : entries).map(e => e.main.temp);
        temps = {
          min: Math.round(Math.min(...allTemps)),
          max: Math.round(Math.max(...allTemps)),
          avg: Math.round(allTemps.reduce((a, b) => a + b, 0) / allTemps.length)
        };
        const mid = entries[Math.floor(entries.length / 2)];
        weatherData = {
          description: mid.weather[0].description,
          humidity: mid.main.humidity,
          wind_speed: Math.round(mid.wind.speed),
          icon: mid.weather[0].icon
        };
      } catch (e) {}
    }

    const stmt = db.prepare(`
      INSERT INTO weather_searches
        (location_input, resolved_location, latitude, longitude,
         date_from, date_to, temperature_min, temperature_max, temperature_avg,
         weather_description, humidity, wind_speed, icon, raw_weather_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      location, displayName, lat, lon,
      date_from || null, date_to || null,
      temps?.min ?? null, temps?.max ?? null, temps?.avg ?? null,
      weatherData?.description ?? null, weatherData?.humidity ?? null,
      weatherData?.wind_speed ?? null, weatherData?.icon ?? null,
      JSON.stringify({ temps, weather: weatherData })
    );
    const created = db.prepare('SELECT * FROM weather_searches WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Search saved successfully.', search: created });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to save search.' });
  }
});

// READ ALL
router.get('/', (req, res) => {
  const { location, date_from, date_to, limit = 50, offset = 0 } = req.query;
  let query = 'SELECT * FROM weather_searches WHERE 1=1';
  const params = [];
  if (location) { query += ' AND (resolved_location LIKE ? OR location_input LIKE ?)'; params.push(`%${location}%`, `%${location}%`); }
  if (date_from) { query += ' AND date_from >= ?'; params.push(date_from); }
  if (date_to) { query += ' AND date_to <= ?'; params.push(date_to); }
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));
  const rows = db.prepare(query).all(...params);
  const total = db.prepare('SELECT COUNT(*) as count FROM weather_searches').get();
  res.json({ total: total.count, results: rows });
});

// READ ONE
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM weather_searches WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Record not found.' });
  res.json(row);
});

// UPDATE
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { location, date_from, date_to } = req.body;
  const existing = db.prepare('SELECT * FROM weather_searches WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Record not found.' });
  if (date_from && !isValidDate(date_from)) return res.status(400).json({ error: 'Invalid date_from format.' });
  if (date_to && !isValidDate(date_to)) return res.status(400).json({ error: 'Invalid date_to format.' });
  const newFrom = date_from || existing.date_from;
  const newTo = date_to || existing.date_to;
  if (newFrom && newTo && new Date(newFrom) > new Date(newTo)) return res.status(400).json({ error: 'date_from must be before date_to.' });

  try {
    let lat = existing.latitude, lon = existing.longitude, displayName = existing.resolved_location;
    if (location && location !== existing.location_input) {
      const resolved = await resolveLocation(location);
      lat = resolved.lat; lon = resolved.lon; displayName = resolved.displayName;
    }
    db.prepare(`
      UPDATE weather_searches SET
        location_input = ?, resolved_location = ?, latitude = ?, longitude = ?,
        date_from = ?, date_to = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(location || existing.location_input, displayName, lat, lon, date_from || existing.date_from, date_to || existing.date_to, id);
    const updated = db.prepare('SELECT * FROM weather_searches WHERE id = ?').get(id);
    res.json({ message: 'Updated successfully.', search: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE ONE
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM weather_searches WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Record not found.' });
  db.prepare('DELETE FROM weather_searches WHERE id = ?').run(req.params.id);
  res.json({ message: 'Record deleted successfully.', deleted: existing });
});

// DELETE MANY
router.delete('/', (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'Provide an array of ids to delete.' });
  const placeholders = ids.map(() => '?').join(',');
  const result = db.prepare(`DELETE FROM weather_searches WHERE id IN (${placeholders})`).run(...ids);
  res.json({ message: `Deleted ${result.changes} record(s).` });
});

module.exports = router;