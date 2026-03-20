import React, { useState, useCallback } from 'react';
import { SearchBar } from './components/SearchBar';
import { CurrentWeather } from './components/CurrentWeather';
import { FiveDayForecast } from './components/FiveDayForecast';
import { HistoryPanel } from './components/HistoryPanel';
import { MapEmbed } from './components/MapEmbed';
import { useWeather } from './hooks/useWeather';
import { getWeatherGradient } from './components/WeatherIcon';
import { createSearch } from './utils/api';
import './App.css';

export default function App() {
  const { weather, forecast, airQuality, mapData, loading, error, fetchWeather, fetchByCoords } = useWeather();
  const [activeTab, setActiveTab] = useState('weather');
  const [historyKey, setHistoryKey] = useState(0);

  const bgGradient = weather ? getWeatherGradient(weather.icon) : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)';

  const handleSearch = useCallback(async (location) => {
    await fetchWeather(location);
    try {
      await createSearch({ location });
      setHistoryKey(k => k + 1);
    } catch (_) {}
  }, [fetchWeather]);

  const handleGeo = useCallback(async (lat, lon) => {
    await fetchByCoords(lat, lon);
    try {
      await createSearch({ location: `${lat},${lon}` });
      setHistoryKey(k => k + 1);
    } catch (_) {}
  }, [fetchByCoords]);

  const handleHistoryClick = useCallback((location) => {
    setActiveTab('weather');
    handleSearch(location);
  }, [handleSearch]);

  return (
    <div className="app" style={{ '--bg-gradient': bgGradient }}>
      <div className="app-bg" />

      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🌤️</span>
            <div>
              <h1 className="logo-title">SkyCast</h1>
              <p className="logo-sub">by Melvin Bryant</p>
            </div>
          </div>
          <div className="header-badge">
            <span>PM Accelerator</span>
            <span className="badge-dot" />
            <span>Full Stack Assessment</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <SearchBar onSearch={handleSearch} onGeoSearch={handleGeo} loading={loading} />

        {error && (
          <div className="error-card">
            <span className="error-icon">⚠️</span>
            <div>
              <strong>Couldn't load weather</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {(weather || forecast) && (
          <div className="tabs">
            <button className={`tab ${activeTab === 'weather' ? 'tab--active' : ''}`} onClick={() => setActiveTab('weather')}>
              🌡️ Weather
            </button>
            <button className={`tab ${activeTab === 'forecast' ? 'tab--active' : ''}`} onClick={() => setActiveTab('forecast')}>
              📅 5-Day
            </button>
            <button className={`tab ${activeTab === 'map' ? 'tab--active' : ''}`} onClick={() => setActiveTab('map')}>
              🗺️ Map
            </button>
            <button className={`tab ${activeTab === 'history' ? 'tab--active' : ''}`} onClick={() => setActiveTab('history')}>
              🗃️ History
            </button>
          </div>
        )}

        <div className="tab-content">
          {activeTab === 'weather' && (
            <>
              {loading && (
                <div className="loading-card">
                  <div className="loading-spinner" />
                  <p>Fetching weather data...</p>
                </div>
              )}
              {!loading && weather && (
                <CurrentWeather weather={weather} airQuality={airQuality} />
              )}
              {!loading && !weather && !error && (
                <div className="welcome-card">
                  <div className="welcome-icon">🌍</div>
                  <h2>Find Weather Anywhere</h2>
                  <p>Search by city name, ZIP code, GPS coordinates, or any landmark.</p>
                  <p>Or use your current location for instant local weather.</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'forecast' && <FiveDayForecast forecast={forecast} />}
          {activeTab === 'map' && <MapEmbed mapData={mapData} location={weather?.location} />}
          {activeTab === 'history' && <HistoryPanel key={historyKey} onLocationClick={handleHistoryClick} />}
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-about">
            <strong>PM Accelerator</strong>
            <p>
              Product Manager Accelerator is the world's leading PM career launch program.
              We help aspiring and early-career product managers break into top tech companies
              through mentorship, real-world projects, and a proven curriculum.
              Our community spans 30+ countries with alumni at companies like Google, Meta, Amazon, and Microsoft.
            </p>
          </div>
          <div className="footer-meta">
            <p>Built by <strong>Melvin Bryant</strong></p>
            <p>Full Stack Assessment · React + Node.js + SQLite</p>
          </div>
        </div>
      </footer>
    </div>
  );
}