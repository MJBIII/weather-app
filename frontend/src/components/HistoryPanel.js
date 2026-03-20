import React, { useState, useEffect, useCallback } from 'react';
import { getAllSearches, createSearch, updateSearch, deleteSearch, exportData } from '../utils/api';

export function HistoryPanel({ onLocationClick }) {
  const [searches, setSearches] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [createForm, setCreateForm] = useState({ location: '', date_from: '', date_to: '' });
  const [showCreate, setShowCreate] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const loadSearches = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllSearches({ limit: 20 });
      setSearches(data.results || []);
      setTotal(data.total || 0);
    } catch (e) {
      setError('Failed to load search history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSearches(); }, [loadSearches]);

  const showMsg = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.location.trim()) return showMsg('Location is required.', true);
    setCreateLoading(true);
    try {
      await createSearch(createForm);
      setCreateForm({ location: '', date_from: '', date_to: '' });
      setShowCreate(false);
      showMsg('Search record created!');
      loadSearches();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Failed to create record.', true);
    } finally {
      setCreateLoading(false);
    }
  };

  const startEdit = (search) => {
    setEditingId(search.id);
    setEditForm({
      location: search.location_input || '',
      date_from: search.date_from || '',
      date_to: search.date_to || ''
    });
  };

  const handleUpdate = async (id) => {
    try {
      await updateSearch(id, editForm);
      setEditingId(null);
      showMsg('Record updated!');
      loadSearches();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Update failed.', true);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await deleteSearch(id);
      showMsg('Record deleted.');
      loadSearches();
    } catch (err) {
      showMsg('Delete failed.', true);
    }
  };

  return (
    <div className="history-panel">
      <div className="panel-header">
        <h3 className="section-title">🗃️ Search History <span className="record-count">({total} records)</span></h3>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showCreate && (
        <form onSubmit={handleCreate} className="crud-form">
          <h4>Create New Record</h4>
          <div className="form-row">
            <input
              className="form-input"
              placeholder="Location (city, zip, coords...)"
              value={createForm.location}
              onChange={e => setCreateForm(f => ({ ...f, location: e.target.value }))}
              required
            />
          </div>
          <div className="form-row form-row--two">
            <input
              type="date"
              className="form-input"
              value={createForm.date_from}
              onChange={e => setCreateForm(f => ({ ...f, date_from: e.target.value }))}
            />
            <input
              type="date"
              className="form-input"
              value={createForm.date_to}
              onChange={e => setCreateForm(f => ({ ...f, date_to: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={createLoading}>
            {createLoading ? 'Saving...' : 'Save Record'}
          </button>
        </form>
      )}

      <div className="export-row">
        <span className="export-label">Export:</span>
        {['json', 'csv', 'xml', 'pdf', 'markdown'].map(fmt => (
          <button key={fmt} className="btn btn-export" onClick={() => exportData(fmt)}>
            {fmt.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-text">Loading records...</div>
      ) : searches.length === 0 ? (
        <div className="empty-state">No records yet. Search for weather to start saving history.</div>
      ) : (
        <div className="records-list">
          {searches.map(search => (
            <div key={search.id} className="record-card">
              {editingId === search.id ? (
                <div className="edit-form">
                  <input
                    className="form-input"
                    value={editForm.location}
                    onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="Location"
                  />
                  <div className="form-row form-row--two">
                    <input
                      type="date"
                      className="form-input"
                      value={editForm.date_from}
                      onChange={e => setEditForm(f => ({ ...f, date_from: e.target.value }))}
                    />
                    <input
                      type="date"
                      className="form-input"
                      value={editForm.date_to}
                      onChange={e => setEditForm(f => ({ ...f, date_to: e.target.value }))}
                    />
                  </div>
                  <div className="edit-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleUpdate(search.id)}>Save</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="record-info">
                    <button
                      className="record-location"
                      onClick={() => onLocationClick(search.location_input)}
                    >
                      📍 {search.resolved_location || search.location_input}
                    </button>
                    {search.date_from && (
                      <span className="record-dates">{search.date_from} → {search.date_to || '?'}</span>
                    )}
                    {search.temperature_avg && (
                      <span className="record-temp">Avg {search.temperature_avg}°F · {search.weather_description}</span>
                    )}
                    <span className="record-meta">{new Date(search.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="record-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(search)}>✏️</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(search.id)}>🗑️</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}