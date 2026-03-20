import React, { useState } from 'react';

export function SearchBar({ onSearch, onGeoSearch, loading }) {
  const [input, setInput] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  };

  const handleGeoLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        onGeoSearch(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError('Unable to get your location. Please allow location access and try again.');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="search-section">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="City, zip code, landmark, or coordinates..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            autoComplete="off"
            spellCheck="false"
          />
          <button
            type="submit"
            className="search-btn"
            disabled={loading || !input.trim()}
          >
            {loading ? <span className="spinner" /> : 'Search'}
          </button>
        </div>
        <p className="search-hint">
          Try: "Atlanta, GA" · "30301" · "33.749,-84.388" · "Eiffel Tower" · "Tokyo"
        </p>
      </form>

      <div className="geo-section">
        <button
          className="geo-btn"
          onClick={handleGeoLocation}
          disabled={geoLoading || loading}
        >
          {geoLoading ? (
            <><span className="spinner" /> Locating...</>
          ) : (
            <><span>📍</span> Use My Current Location</>
          )}
        </button>
        {geoError && <p className="error-text">{geoError}</p>}
      </div>
    </div>
  );
}