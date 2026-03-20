import React from 'react';

export function MapEmbed({ mapData, location }) {
  if (!mapData) return null;

  return (
    <div className="map-section">
      <h3 className="section-title">🗺️ Location Map</h3>
      <div className="map-container">
        {mapData.embed_url ? (
          <iframe
            title="Location Map"
            src={mapData.embed_url}
            width="100%"
            height="300"
            style={{ border: 'none', borderRadius: '12px' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="map-fallback">
            <p>Map preview unavailable.</p>
            <a href={mapData.map_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Open in {mapData.provider || 'Maps'} →
            </a>
          </div>
        )}
        {mapData.fallback && (
          <p className="map-provider-note">Map via OpenStreetMap (free fallback)</p>
        )}
      </div>
    </div>
  );
}