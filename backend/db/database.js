const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'weather.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS weather_searches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_input TEXT NOT NULL,
    resolved_location TEXT,
    latitude REAL,
    longitude REAL,
    date_from TEXT,
    date_to TEXT,
    temperature_min REAL,
    temperature_max REAL,
    temperature_avg REAL,
    weather_description TEXT,
    humidity INTEGER,
    wind_speed REAL,
    icon TEXT,
    raw_weather_json TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS saved_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;