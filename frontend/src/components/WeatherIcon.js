import React from 'react';

const ICON_MAP = {
  '01d': { emoji: '☀️', label: 'Clear Sky' },
  '01n': { emoji: '🌙', label: 'Clear Night' },
  '02d': { emoji: '⛅', label: 'Few Clouds' },
  '02n': { emoji: '☁️', label: 'Few Clouds' },
  '03d': { emoji: '🌥️', label: 'Scattered Clouds' },
  '03n': { emoji: '🌥️', label: 'Scattered Clouds' },
  '04d': { emoji: '☁️', label: 'Broken Clouds' },
  '04n': { emoji: '☁️', label: 'Overcast' },
  '09d': { emoji: '🌧️', label: 'Shower Rain' },
  '09n': { emoji: '🌧️', label: 'Shower Rain' },
  '10d': { emoji: '🌦️', label: 'Rain' },
  '10n': { emoji: '🌧️', label: 'Rain' },
  '11d': { emoji: '⛈️', label: 'Thunderstorm' },
  '11n': { emoji: '⛈️', label: 'Thunderstorm' },
  '13d': { emoji: '❄️', label: 'Snow' },
  '13n': { emoji: '❄️', label: 'Snow' },
  '50d': { emoji: '🌫️', label: 'Mist/Fog' },
  '50n': { emoji: '🌫️', label: 'Mist/Fog' },
};

export function WeatherIcon({ icon, size = 48, useImage = true }) {
  const fallback = ICON_MAP[icon] || { emoji: '🌡️', label: 'Weather' };

  if (useImage && icon) {
    return (
      <img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={fallback.label}
        width={size}
        height={size}
        style={{ imageRendering: 'crisp-edges' }}
      />
    );
  }

  return (
    <span style={{ fontSize: size * 0.8, lineHeight: 1 }} title={fallback.label}>
      {fallback.emoji}
    </span>
  );
}

export function getWeatherEmoji(icon) {
  return (ICON_MAP[icon] || { emoji: '🌡️' }).emoji;
}

export function getWeatherGradient(icon) {
  if (!icon) return 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';

  const code = icon.replace('d', '').replace('n', '');
  const isNight = icon.endsWith('n');

  const gradients = {
    '01': isNight
      ? 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)'
      : 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    '02': isNight
      ? 'linear-gradient(135deg, #1a1a2e 0%, #404060 100%)'
      : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    '03': 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)',
    '04': 'linear-gradient(135deg, #757f9a 0%, #d7dde8 100%)',
    '09': 'linear-gradient(135deg, #4b79a1 0%, #283e51 100%)',
    '10': 'linear-gradient(135deg, #3a7bd5 0%, #3a6073 100%)',
    '11': 'linear-gradient(135deg, #373b44 0%, #4286f4 100%)',
    '13': 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
    '50': 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)',
  };

  return gradients[code] || 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
}