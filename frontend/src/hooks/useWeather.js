import { useState, useCallback } from 'react';
import { getCurrentWeather, getForecast, getAirQuality, getMapData } from '../utils/api';

export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = useCallback(async (location) => {
    setLoading(true);
    setError(null);
    setWeather(null);
    setForecast(null);
    setAirQuality(null);
    setMapData(null);

    try {
      const [weatherData, forecastData] = await Promise.all([
        getCurrentWeather(location),
        getForecast(location)
      ]);

      setWeather(weatherData);
      setForecast(forecastData);

      getAirQuality(weatherData.lat, weatherData.lon)
        .then(setAirQuality)
        .catch(() => {});

      getMapData({ location, lat: weatherData.lat, lon: weatherData.lon })
        .then(setMapData)
        .catch(() => {});

    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByCoords = useCallback(async (lat, lon) => {
    await fetchWeather(`${lat},${lon}`);
  }, [fetchWeather]);

  return { weather, forecast, airQuality, mapData, loading, error, fetchWeather, fetchByCoords };
}