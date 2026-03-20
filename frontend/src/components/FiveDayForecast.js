import React from 'react';
import { WeatherIcon } from './WeatherIcon';

function formatDay(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function FiveDayForecast({ forecast }) {
  if (!forecast?.forecast) return null;

  return (
    <div className="forecast-section">
      <h3 className="section-title">📅 5-Day Forecast</h3>
      <div className="forecast-grid">
        {forecast.forecast.map((day, i) => (
          <div key={day.date} className={`forecast-card ${i === 0 ? 'forecast-card--today' : ''}`}>
            <p className="forecast-day">{formatDay(day.date)}</p>
            <WeatherIcon icon={day.icon} size={44} />
            <p className="forecast-desc">{day.description}</p>
            <div className="forecast-temps">
              <span className="temp-high">{day.temp_max}°</span>
              <span className="temp-separator">/</span>
              <span className="temp-low">{day.temp_min}°</span>
            </div>
            <div className="forecast-details">
              <span>💧 {day.humidity}%</span>
              <span>💨 {day.wind_speed} mph</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}