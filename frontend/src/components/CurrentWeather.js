import React from 'react';
import { WeatherIcon } from './WeatherIcon';

function formatTime(unix, timezone) {
  return new Date((unix + timezone) * 1000).toUTCString().match(/\d{2}:\d{2}/)?.[0] || '--:--';
}

function windDirection(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export function CurrentWeather({ weather, airQuality }) {
  if (!weather) return null;

  const aqiColors = ['', '#00e400', '#ffff00', '#ff7e00', '#ff0000', '#8f3f97'];
  const aqiLabels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

  return (
    <div className="current-weather">
      <div className="weather-header">
        <div className="weather-location">
          <span className="location-pin">📍</span>
          <div>
            <h2 className="location-name">{weather.location}</h2>
            <p className="location-coords">{weather.lat?.toFixed(4)}, {weather.lon?.toFixed(4)}</p>
          </div>
        </div>
        <div className="weather-main">
          <WeatherIcon icon={weather.icon} size={80} />
          <div className="temp-display">
            <span className="temp-value">{weather.temperature}°</span>
            <span className="temp-unit">F</span>
          </div>
        </div>
        <p className="weather-desc">{weather.description}</p>
        <p className="feels-like">Feels like {weather.feels_like}°F · High {weather.temp_max}° / Low {weather.temp_min}°</p>
      </div>

      <div className="weather-grid">
        <div className="weather-stat">
          <span className="stat-icon">💧</span>
          <span className="stat-label">Humidity</span>
          <span className="stat-value">{weather.humidity}%</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">💨</span>
          <span className="stat-label">Wind</span>
          <span className="stat-value">{weather.wind_speed} mph {windDirection(weather.wind_direction)}</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">👁️</span>
          <span className="stat-label">Visibility</span>
          <span className="stat-value">{weather.visibility ? (weather.visibility / 1609).toFixed(1) + ' mi' : 'N/A'}</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">🌡️</span>
          <span className="stat-label">Pressure</span>
          <span className="stat-value">{weather.pressure} hPa</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">🌅</span>
          <span className="stat-label">Sunrise</span>
          <span className="stat-value">{formatTime(weather.sunrise, weather.timezone)}</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">🌇</span>
          <span className="stat-label">Sunset</span>
          <span className="stat-value">{formatTime(weather.sunset, weather.timezone)}</span>
        </div>
        {airQuality && (
          <div className="weather-stat">
            <span className="stat-icon">🌬️</span>
            <span className="stat-label">Air Quality</span>
            <span className="stat-value" style={{ color: aqiColors[airQuality.aqi] || '#fff' }}>
              {aqiLabels[airQuality.aqi] || 'N/A'}
            </span>
          </div>
        )}
      </div>

      <div className="travel-tips">
        <h4>🧳 Travel Considerations</h4>
        <ul>
          {weather.humidity > 70 && <li>High humidity — pack breathable clothing.</li>}
          {weather.wind_speed > 20 && <li>Strong winds — secure loose items when outdoors.</li>}
          {weather.temperature < 32 && <li>Freezing temperatures — dress in layers, watch for ice.</li>}
          {weather.temperature > 90 && <li>Heat advisory conditions — stay hydrated and seek shade.</li>}
          {weather.visibility < 3000 && <li>Low visibility — drive carefully, check flight statuses.</li>}
          {airQuality && airQuality.aqi >= 3 && <li>Moderate–poor air quality — consider a mask if sensitive.</li>}
          {weather.description.includes('rain') && <li>Rain expected — bring an umbrella or waterproof layer.</li>}
          {weather.description.includes('snow') && <li>Snow in forecast — allow extra travel time.</li>}
          {weather.temperature >= 60 && weather.temperature <= 75 && weather.humidity < 60 && (
            <li>Ideal conditions for outdoor activities! ✅</li>
          )}
        </ul>
      </div>
    </div>
  );
}