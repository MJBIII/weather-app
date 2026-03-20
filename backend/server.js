require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/weather', require('./routes/weather'));
app.use('/api/searches', require('./routes/searches'));
app.use('/api/export', require('./routes/export'));
app.use('/api/extras', require('./routes/extras'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Weather App by Melvin Bryant',
    assessment: 'PM Accelerator Full Stack Assessment',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.', detail: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🌤️  Weather App Server running on http://localhost:${PORT}`);
  console.log(`   Created by: Melvin Bryant | PM Accelerator Assessment`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;