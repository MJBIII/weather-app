const express = require('express');
const router = express.Router();
const axios = require('axios');

// YouTube
router.get('/youtube', async (req, res) => {
  const { location } = req.query;
  if (!location) return res.status(400).json({ error: 'Location required.' });
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    const query = encodeURIComponent(`${location} travel weather`);
    return res.json({ fallback: true, search_url: `https://www.youtube.com/results?search_query=${query}`, message: 'YouTube API key not configured.' });
  }
  try {
    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: { part: 'snippet', q: `${location} travel weather`, type: 'video', maxResults: 3, key: apiKey }
    });
    const videos = response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      channel: item.snippet.channelTitle
    }));
    res.json({ videos });
  } catch (err) {
    res.status(500).json({ error: 'YouTube API request failed.', detail: err.message });
  }
});

// Map
router.get('/map', async (req, res) => {
  const { location, lat, lon } = req.query;
  const mapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!mapsApiKey) {
    let osmUrl;
    if (lat && lon) { osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=12`; }
    else { osmUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(location || '')}`; }
    return res.json({
      fallback: true,
      provider: 'OpenStreetMap',
      embed_url: lat && lon ? `https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(lon)-0.05},${parseFloat(lat)-0.05},${parseFloat(lon)+0.05},${parseFloat(lat)+0.05}&layer=mapnik&marker=${lat},${lon}` : null,
      map_url: osmUrl, lat: lat || null, lon: lon || null
    });
  }
  const query = lat && lon ? `${lat},${lon}` : encodeURIComponent(location || '');
  res.json({ provider: 'Google Maps', embed_url: `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${query}`, map_url: `https://maps.google.com/?q=${query}`, lat: lat || null, lon: lon || null });
});

// Air Quality
router.get('/airquality', async (req, res) => {
  const { lat, lon } = req.query;
  const apiKey = process.env.OWM_API_KEY;
  if (!lat || !lon) return res.status(400).json({ error: 'lat and lon required.' });
  if (!apiKey) return res.status(500).json({ error: 'API key not configured.' });
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/air_pollution', {
      params: { lat, lon, appid: apiKey }
    });
    const aqi = response.data.list[0];
    const aqiLabels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    res.json({ aqi: aqi.main.aqi, aqi_label: aqiLabels[aqi.main.aqi] || 'Unknown', components: aqi.components });
  } catch (err) {
    res.status(500).json({ error: 'Air quality data unavailable.' });
  }
});

module.exports = router;