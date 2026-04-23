import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

// ── Utility ───────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const EMPTY_FORM = {
  itemName: '',
  description: '',
  type: 'Lost',
  location: '',
  date: new Date().toISOString().split('T')[0],
  contactInfo: '',
};

// ════════════════════════════════════════════════════════════════
//  ItemFormFields — OUTSIDE Dashboard so it never remounts
// ════════════════════════════════════════════════════════════════
const ItemFormFields = ({ form, onChange, prefix }) => (
  <div className="row g-3">
    <div className="col-md-8">
      <label htmlFor={`${prefix}-itemName`} className="form-label">Item Name</label>
      <input
        type="text"
        id={`${prefix}-itemName`}
        name="itemName"
        className="form-control"
        placeholder="e.g. Blue Water Bottle"
        value={form.itemName}
        onChange={onChange}
        required
      />
    </div>
    <div className="col-md-4">
      <label htmlFor={`${prefix}-type`} className="form-label">Type</label>
      <select
        id={`${prefix}-type`}
        name="type"
        className="form-select"
        value={form.type}
        onChange={onChange}
        required
      >
        <option value="Lost">Lost</option>
        <option value="Found">Found</option>
      </select>
    </div>
    <div className="col-12">
      <label htmlFor={`${prefix}-description`} className="form-label">Description</label>
      <textarea
        id={`${prefix}-description`}
        name="description"
        className="form-control"
        placeholder="Describe the item in detail..."
        rows="2"
        value={form.description}
        onChange={onChange}
        required
      />
    </div>
    <div className="col-md-6">
      <label htmlFor={`${prefix}-location`} className="form-label">Location</label>
      <input
        type="text"
        id={`${prefix}-location`}
        name="location"
        className="form-control"
        placeholder="e.g. Library, Block B"
        value={form.location}
        onChange={onChange}
        required
      />
    </div>
    <div className="col-md-6">
      <label htmlFor={`${prefix}-date`} className="form-label">Date</label>
      <input
        type="date"
        id={`${prefix}-date`}
        name="date"
        className="form-control"
        value={form.date}
        onChange={onChange}
        required
      />
    </div>
    <div className="col-12">
      <label htmlFor={`${prefix}-contactInfo`} className="form-label">Contact Info</label>
      <input
        type="text"
        id={`${prefix}-contactInfo`}
        name="contactInfo"
        className="form-control"
        placeholder="Phone number or email"
        value={form.contactInfo}
        onChange={onChange}
        required
      />
    </div>
  </div>
);

// ════════════════════════════════════════════════════════════════
//  ItemCard — OUTSIDE Dashboard so it never remounts
// ════════════════════════════════════════════════════════════════
const ItemCard = ({ item, storedUser, onEdit, onDeleteConfirm, pendingDeleteId, onDeleteRequest, onDeleteCancel }) => {
  const isOwner = storedUser && item.postedBy && item.postedBy._id === storedUser.id;
  const isPending = pendingDeleteId === item._id;

  return (
    <div className="item-card">
      <div className="item-card-header">
        <span className="item-name">{item.itemName}</span>
        <span className={item.type === 'Lost' ? 'badge-lost' : 'badge-found'}>
          {item.type === 'Lost' ? '⚠ LOST' : '✓ FOUND'}
        </span>
      </div>

      <p className="item-description">{item.description}</p>

      <div className="item-meta">
        <div className="item-meta-row">
          <i className="bi bi-geo-alt-fill"></i>
          <span>{item.location}</span>
        </div>
        <div className="item-meta-row">
          <i className="bi bi-calendar3"></i>
          <span>{formatDate(item.date)}</span>
        </div>
        <div className="item-meta-row">
          <i className="bi bi-telephone-fill"></i>
          <span>{item.contactInfo}</span>
        </div>
        <div className="item-meta-row">
          <i className="bi bi-person-fill"></i>
          <span>{item.postedBy?.name || 'Unknown'}</span>
        </div>
      </div>

      {isOwner && (
        <>
          <div className="item-actions">
            <button
              id={`btn-edit-${item._id}`}
              className="btn-action-edit"
              onClick={() => onEdit(item)}
              disabled={isPending}
            >
              <i className="bi bi-pencil-fill"></i> Edit
            </button>
            <button
              id={`btn-delete-${item._id}`}
              className="btn-action-delete"
              onClick={() => onDeleteRequest(item._id)}
            >
              <i className="bi bi-trash3-fill"></i> Delete
            </button>
          </div>

          {isPending && (
            <div style={{
              marginTop: '0.6rem',
              padding: '0.55rem 0.75rem',
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}>
              <span style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600 }}>
                <i className="bi bi-exclamation-triangle-fill" style={{ marginRight: '0.3rem' }}></i>
                Are you sure?
              </span>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  id={`btn-confirm-delete-${item._id}`}
                  onClick={() => onDeleteConfirm(item._id)}
                  style={{
                    background: '#ef4444', border: 'none', borderRadius: '6px',
                    color: '#fff', fontSize: '0.78rem', fontWeight: 700,
                    padding: '0.3rem 0.8rem', cursor: 'pointer',
                  }}
                >
                  Yes, Delete
                </button>
                <button
                  id={`btn-cancel-delete-${item._id}`}
                  onClick={onDeleteCancel}
                  style={{
                    background: 'rgba(100,116,139,0.25)', border: '1px solid #334155',
                    borderRadius: '6px', color: '#94a3b8', fontSize: '0.78rem',
                    fontWeight: 600, padding: '0.3rem 0.8rem', cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════════════════════════════
const Dashboard = () => {
  const navigate = useNavigate();

  const storedUser = (() => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  })();

  // ── State ──────────────────────────────────────────────────
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // inline delete confirm
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  // ── Auth guard ─────────────────────────────────────────────
  useEffect(() => {
    if (!localStorage.getItem('token')) navigate('/');
  }, [navigate]);

  // ── Fetch items ────────────────────────────────────────────
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/api/items');
      setItems(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  // ── Logout ─────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  // ── Add Item ───────────────────────────────────────────────
  const handleAddChange = (e) =>
    setAddForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');
    setAddSuccess('');
    const { itemName, description, type, location, contactInfo } = addForm;
    if (!itemName || !description || !type || !location || !contactInfo) {
      setAddError('All fields are required.');
      return;
    }
    try {
      setFormLoading(true);
      await api.post('/api/items', addForm);
      setAddSuccess('Item posted successfully!');
      setAddForm(EMPTY_FORM);
      fetchItems();
      setSearchResults(null);
      setTimeout(() => setAddSuccess(''), 3000);
    } catch (err) {
      setAddError(err.response?.data?.message || 'Failed to add item.');
    } finally {
      setFormLoading(false);
    }
  };

  // ── Search ─────────────────────────────────────────────────
  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchError('');
    if (!searchQuery.trim()) { setSearchResults(null); return; }
    try {
      setSearchLoading(true);
      const { data } = await api.get(
        `/api/items/search?name=${encodeURIComponent(searchQuery.trim())}`
      );
      setSearchResults(data);
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Search failed.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setSearchError('');
  };

  // ── Edit ───────────────────────────────────────────────────
  const openEditModal = (item) => {
    setEditItem(item);
    setEditError('');
    setEditForm({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      date: item.date ? item.date.split('T')[0] : new Date().toISOString().split('T')[0],
      contactInfo: item.contactInfo,
    });
  };

  const handleEditChange = (e) =>
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');
    const { itemName, description, type, location, contactInfo } = editForm;
    if (!itemName || !description || !type || !location || !contactInfo) {
      setEditError('All fields are required.');
      return;
    }
    try {
      setEditLoading(true);
      await api.put(`/api/items/${editItem._id}`, editForm);
      setEditItem(null);
      fetchItems();
      setSearchResults(null);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update item.');
    } finally {
      setEditLoading(false);
    }
  };

  // ── Delete (inline confirm — no window.confirm) ────────────
  const handleDeleteRequest = (itemId) => {
    setDeleteError('');
    setPendingDeleteId(itemId);
  };

  const handleDeleteCancel = () => setPendingDeleteId(null);

  const handleDeleteConfirm = async (itemId) => {
    try {
      await api.delete(`/api/items/${itemId}`);
      setPendingDeleteId(null);
      setItems((prev) => prev.filter((i) => i._id !== itemId));
      if (searchResults) {
        setSearchResults((prev) => prev.filter((i) => i._id !== itemId));
      }
    } catch (err) {
      setPendingDeleteId(null);
      setDeleteError(err.response?.data?.message || 'Failed to delete item.');
      setTimeout(() => setDeleteError(''), 4000);
    }
  };

  // ── Display data ───────────────────────────────────────────
  const displayItems = searchResults !== null ? searchResults : items;
  const lostCount = items.filter((i) => i.type === 'Lost').length;
  const foundCount = items.filter((i) => i.type === 'Found').length;

  // ══════════════════════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════════════════════
  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar-custom">
        <div className="container-fluid px-4">
          <div className="d-flex justify-content-between align-items-center w-100">
            <a className="navbar-brand-custom" href="#top" id="navbar-brand">
              <span className="brand-icon">🔍</span>
              Campus Lost &amp; Found
            </a>
            <div className="navbar-user-info">
              {storedUser && (
                <>
                  <div className="user-avatar" title={storedUser.name}>
                    {storedUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-name-text">{storedUser.name}</span>
                </>
              )}
              <button id="btn-logout" className="btn-logout" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right"></i> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN */}
      <div className="dashboard-wrapper" id="top">
        <div className="container-fluid px-3 px-md-4">
          <div className="row g-4">

            {/* LEFT — Add Form */}
            <div className="col-lg-4">
              <div className="panel-card">
                <h2 className="section-title">
                  <i className="bi bi-plus-circle-fill"></i> Report an Item
                </h2>

                {addError && (
                  <div className="alert-custom alert-danger-custom">
                    <i className="bi bi-exclamation-circle-fill"></i> {addError}
                  </div>
                )}
                {addSuccess && (
                  <div className="alert-custom alert-success-custom">
                    <i className="bi bi-check-circle-fill"></i> {addSuccess}
                  </div>
                )}
                {deleteError && (
                  <div className="alert-custom alert-danger-custom">
                    <i className="bi bi-exclamation-circle-fill"></i> {deleteError}
                  </div>
                )}

                <form onSubmit={handleAddSubmit} id="form-add-item">
                  <ItemFormFields form={addForm} onChange={handleAddChange} prefix="add" />
                  <div className="mt-3">
                    <button
                      type="submit"
                      id="btn-add-item"
                      className="btn-primary-custom"
                      disabled={formLoading}
                    >
                      {formLoading ? (
                        <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Posting...</>
                      ) : (
                        <><i className="bi bi-send-fill me-2"></i>Post Item</>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* RIGHT — Items */}
            <div className="col-lg-8">
              {/* Stats */}
              <div className="stats-bar">
                <div className="stat-chip total">
                  <i className="bi bi-grid-3x3-gap-fill" style={{ color: 'var(--primary-light)' }}></i>
                  {items.length} Total
                </div>
                <div className="stat-chip lost">
                  <i className="bi bi-exclamation-triangle-fill" style={{ color: '#f87171' }}></i>
                  {lostCount} Lost
                </div>
                <div className="stat-chip found">
                  <i className="bi bi-check-circle-fill" style={{ color: '#34d399' }}></i>
                  {foundCount} Found
                </div>
              </div>

              {/* Search */}
              <form onSubmit={handleSearch} id="form-search">
                <div className="search-wrapper">
                  <input
                    type="text"
                    id="search-input"
                    className="form-control"
                    placeholder="Search by item name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" id="btn-search" className="btn-search" disabled={searchLoading}>
                    {searchLoading
                      ? <span className="spinner-border spinner-border-sm" role="status"></span>
                      : <><i className="bi bi-search"></i> Search</>}
                  </button>
                  {searchResults !== null && (
                    <button type="button" id="btn-clear-search" className="btn-clear" onClick={handleClearSearch}>
                      <i className="bi bi-x-lg"></i> Clear
                    </button>
                  )}
                </div>
              </form>

              {searchError && (
                <div className="alert-custom alert-danger-custom mb-3">
                  <i className="bi bi-exclamation-circle-fill"></i> {searchError}
                </div>
              )}

              <h2 className="section-title">
                <i className="bi bi-collection-fill"></i>
                {searchResults !== null ? `Search Results (${searchResults.length})` : 'All Items'}
              </h2>

              {loading ? (
                <div className="loading-wrapper">
                  <div className="spinner-custom"></div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading items...</span>
                </div>
              ) : displayItems.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">{searchResults !== null ? '🔍' : '📭'}</div>
                  <h3>{searchResults !== null ? 'No items match your search' : 'No items posted yet'}</h3>
                  <p>{searchResults !== null ? 'Try a different search term.' : 'Be the first to report a lost or found item!'}</p>
                </div>
              ) : (
                <div className="row g-3" id="items-grid">
                  {displayItems.map((item) => (
                    <div className="col-md-6 col-xl-4" key={item._id}>
                      <ItemCard
                        item={item}
                        storedUser={storedUser}
                        onEdit={openEditModal}
                        onDeleteConfirm={handleDeleteConfirm}
                        pendingDeleteId={pendingDeleteId}
                        onDeleteRequest={handleDeleteRequest}
                        onDeleteCancel={handleDeleteCancel}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editItem && (
        <div className="modal-custom" id="modal-edit" role="dialog" aria-modal="true">
          <div className="modal-content-custom">
            <div className="modal-header-custom">
              <span className="modal-title-custom">
                <i className="bi bi-pencil-square me-2"></i>Edit Item
              </span>
              <button id="btn-close-modal" className="btn-modal-close" onClick={() => setEditItem(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {editError && (
              <div className="alert-custom alert-danger-custom">
                <i className="bi bi-exclamation-circle-fill"></i> {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} id="form-edit-item">
              <ItemFormFields form={editForm} onChange={handleEditChange} prefix="edit" />
              <div className="d-flex gap-2 mt-3">
                <button type="button" className="btn-clear" style={{ flex: 1 }} onClick={() => setEditItem(null)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-edit"
                  className="btn-primary-custom"
                  style={{ flex: 2, width: 'auto' }}
                  disabled={editLoading}
                >
                  {editLoading
                    ? <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Saving...</>
                    : <><i className="bi bi-check-lg me-2"></i>Save Changes</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
