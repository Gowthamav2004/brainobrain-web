import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Image as ImageIcon,
  BookOpen, Calendar, HelpCircle, Award, MessageSquare, MapPin, Settings,
  LogOut, Plus, Edit, Trash2, ExternalLink, Save, Search, CheckCircle2,
  ChevronRight, RefreshCw, X, Link as LinkIcon, Eye, Check, AlertCircle,
  Users, Quote, Upload, GraduationCap
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { API_URL, resolveAssetUrl } from '../../config/api';
import './AdminDashboard.css';

const API = API_URL;

// Reusable authenticated fetcher
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('adminToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string' && !(options.body instanceof FormData)
      ? JSON.stringify(options.body)
      : options.body
  };

  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const res = await fetch(`${API}${endpoint}`, config);
  if (res.status === 401) {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin';
    return null;
  }
  return res.json();
};

const ImageUploadField = ({ label, value, onChange, addToast, compact = false }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await apiCall('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      if (res?.success && res.imageUrl) {
        onChange(res.imageUrl);
        if (addToast) addToast('Image uploaded and attached!');
      } else {
        if (addToast) addToast(res?.error || 'Image upload failed', 'error');
      }
    } catch {
      if (addToast) addToast('Image upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <div className={`upload-field-box ${compact ? 'compact' : ''}`}>
        <div className="upload-field-preview">
          {value ? (
            <img src={resolveAssetUrl(value)} alt={label || 'Preview'} />
          ) : (
            <div className="upload-field-placeholder">
              <ImageIcon size={22} />
              <span>No image</span>
            </div>
          )}
        </div>
        <div className="upload-field-controls">
          <div className="upload-field-actions">
            <label className="admin-btn admin-btn-primary upload-trigger-btn">
              <Upload size={15} />
              {uploading ? 'Uploading...' : (value ? 'Change Image' : 'Upload Image')}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
                disabled={uploading}
              />
            </label>
            {value && (
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => onChange('')}
              >
                Remove
              </button>
            )}
          </div>
          {value && (
            <div className="upload-field-filename" title={value}>
              Attached: <span>{value.split('/').pop()}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);

  // CMS Content Context
  const { content, saveContent, loading: contentLoading, settings: globalSettings, saveSettings: saveGlobalSettings, refreshSettings } = useContent();

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  return (
    <div className="admin-layout">
      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* --- SIDEBAR --- */}
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-info">
            <img src="/logo.png" alt="Logo" className="brand-logo-img" />
            {!sidebarCollapsed && (
              <div className="brand-text">
                <h2>Brainobrain</h2>
                <span>ADMIN CONSOLE</span>
              </div>
            )}
          </div>
          <button 
            className="collapse-toggle-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <ChevronRight size={18} style={{ transform: sidebarCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.2s' }} />
          </button>
        </div>

        <nav className="sidebar-menu">
          <button className={`sidebar-menu-btn ${activeSection === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveSection('dashboard')}>
            <span className="sidebar-menu-icon"><LayoutDashboard size={20} /></span>
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'centers' ? 'active' : ''}`} onClick={() => setActiveSection('centers')}>
            <span className="sidebar-menu-icon"><Building2 size={20} /></span>
            {!sidebarCollapsed && <span>Centers</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'enquiries' ? 'active' : ''}`} onClick={() => setActiveSection('enquiries')}>
            <span className="sidebar-menu-icon"><MessageSquare size={20} /></span>
            {!sidebarCollapsed && <span>Enquiries</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'gallery' ? 'active' : ''}`} onClick={() => setActiveSection('gallery')}>
            <span className="sidebar-menu-icon"><ImageIcon size={20} /></span>
            {!sidebarCollapsed && <span>Gallery</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'blogs' ? 'active' : ''}`} onClick={() => setActiveSection('blogs')}>
            <span className="sidebar-menu-icon"><BookOpen size={20} /></span>
            {!sidebarCollapsed && <span>Blog Articles</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'events' ? 'active' : ''}`} onClick={() => setActiveSection('events')}>
            <span className="sidebar-menu-icon"><Calendar size={20} /></span>
            {!sidebarCollapsed && <span>Events</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'faqs' ? 'active' : ''}`} onClick={() => setActiveSection('faqs')}>
            <span className="sidebar-menu-icon"><HelpCircle size={20} /></span>
            {!sidebarCollapsed && <span>FAQs</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'awards' ? 'active' : ''}`} onClick={() => setActiveSection('awards')}>
            <span className="sidebar-menu-icon"><Award size={20} /></span>
            {!sidebarCollapsed && <span>Awards</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'eminent' ? 'active' : ''}`} onClick={() => setActiveSection('eminent')}>
            <span className="sidebar-menu-icon"><Users size={20} /></span>
            {!sidebarCollapsed && <span>Eminent Personalities</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'testimonials' ? 'active' : ''}`} onClick={() => setActiveSection('testimonials')}>
            <span className="sidebar-menu-icon"><Quote size={20} /></span>
            {!sidebarCollapsed && <span>Testimonials</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'districts' ? 'active' : ''}`} onClick={() => setActiveSection('districts')}>
            <span className="sidebar-menu-icon"><MapPin size={20} /></span>
            {!sidebarCollapsed && <span>Districts</span>}
          </button>

          <button className={`sidebar-menu-btn ${activeSection === 'settings' ? 'active' : ''}`} onClick={() => setActiveSection('settings')}>
            <span className="sidebar-menu-icon"><Settings size={20} /></span>
            {!sidebarCollapsed && <span>Site Settings</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-menu-btn" onClick={handleLogout} style={{ color: '#f87171' }}>
            <span className="sidebar-menu-icon"><LogOut size={20} /></span>
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <div className="admin-main-wrapper">
        <header className="admin-header">
          <div className="header-left">
            <span className="header-title-badge">
              {activeSection.toUpperCase().replace('-', ' ')}
            </span>
          </div>

          <div className="header-right">
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-outline" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              <ExternalLink size={14} /> View Live Site
            </a>
            <div className="user-profile-chip">
              <div className="user-avatar">A</div>
              <div className="user-details">
                <div className="user-name">Master Admin</div>
                <div className="user-role-tag">Super Administrator</div>
              </div>
            </div>
            <button className="header-logout-btn" onClick={handleLogout}>
              <LogOut size={14} /> Exit
            </button>
          </div>
        </header>

        <main className="admin-page-content">
          {activeSection === 'dashboard' && <DashboardOverview onNavigate={setActiveSection} addToast={addToast} />}
          {activeSection === 'centers' && <CentersManager addToast={addToast} />}
          {activeSection === 'enquiries' && <EnquiriesManager addToast={addToast} />}
          {activeSection === 'gallery' && <GalleryManager addToast={addToast} />}
          {activeSection === 'blogs' && <BlogsManager addToast={addToast} />}
          {activeSection === 'events' && <EventsManager addToast={addToast} />}
          {activeSection === 'faqs' && <FaqsManager addToast={addToast} />}
          {activeSection === 'awards' && <AwardsManager addToast={addToast} />}
          {activeSection === 'eminent' && <EminentManager addToast={addToast} />}
          {activeSection === 'testimonials' && <TestimonialsManager addToast={addToast} />}
          {activeSection === 'districts' && <DistrictsManager addToast={addToast} />}
          {activeSection === 'settings' && <SiteSettingsManager globalSettings={globalSettings} saveGlobalSettings={saveGlobalSettings} refreshSettings={refreshSettings} addToast={addToast} />}
        </main>
      </div>
    </div>
  );
};

// ============================================================================
// 1. DASHBOARD OVERVIEW SECTION
// ============================================================================
const DashboardOverview = ({ onNavigate, addToast }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    const data = await apiCall('/api/admin/stats');
    if (data) setStats(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div>
      <div className="admin-stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats?.totalEnquiries ?? 0}</h3>
            <p>Total Inquiries</p>
          </div>
          <div className="stat-icon-wrapper stat-icon-green">
            <MessageSquare size={26} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats?.totalCenters ?? 0}</h3>
            <p>Active Centers</p>
          </div>
          <div className="stat-icon-wrapper stat-icon-blue">
            <Building2 size={26} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats?.totalBlogs ?? 0}</h3>
            <p>Published Blogs</p>
          </div>
          <div className="stat-icon-wrapper stat-icon-orange">
            <BookOpen size={26} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats?.totalAwards ?? 0}</h3>
            <p>Awards &amp; Honors</p>
          </div>
          <div className="stat-icon-wrapper stat-icon-purple">
            <Award size={26} />
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="panel-header">
          <h3 className="panel-title"><MessageSquare size={20} color="var(--admin-primary)" /> Recent Inquiries & Leads</h3>
          <button className="admin-btn admin-btn-secondary" onClick={() => onNavigate('enquiries')}>
            View All Enquiries <ChevronRight size={16} />
          </button>
        </div>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Phone</th>
                <th>City</th>
                <th>Message</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Loading inquiries...</td></tr>
              ) : !stats?.recentEnquiries || stats.recentEnquiries.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No inquiries received yet.</td></tr>
              ) : (
                stats.recentEnquiries.map(c => (
                  <tr key={c.id}>
                    <td>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.phone}</td>
                    <td>{c.city}</td>
                    <td style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.message}</td>
                    <td>
                      <span className={`status-pill ${c.status === 'enrolled' ? 'status-pill-green' : c.status === 'contacted' ? 'status-pill-yellow' : 'status-pill-blue'}`}>
                        {c.status || 'New'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CENTERS MANAGER
// ============================================================================
const CentersManager = ({ addToast }) => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCenter, setEditingCenter] = useState(null);
  const [modalTab, setModalTab] = useState('basic');
  const [syncingId, setSyncingId] = useState(null);

  const fetchCenters = async () => {
    setLoading(true);
    const data = await apiCall('/api/admin/centers');
    if (Array.isArray(data)) setCenters(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  const handleSyncGoogle = async (centerId) => {
    setSyncingId(centerId);
    try {
      const res = await apiCall(`/api/admin/centers/${centerId}/sync-google`, { method: 'POST' });
      if (res && res.success) {
        addToast(res.message);
        fetchCenters();
      } else {
        addToast(res?.error || 'Google Sync failed', 'error');
      }
    } catch (err) {
      addToast('Error syncing with Google API', 'error');
    } finally {
      setSyncingId(null);
    }
  };

  const handleSyncSocial = async (centerId) => {
    setSyncingId(`social-${centerId}`);
    try {
      const res = await apiCall(`/api/admin/centers/${centerId}/sync-social`, { method: 'POST' });
      if (res && res.success) {
        addToast(res.message);
        fetchCenters();
      } else {
        addToast(res?.error || 'Social Sync failed', 'error');
      }
    } catch (err) {
      addToast('Error syncing with Meta Graph API', 'error');
    } finally {
      setSyncingId(null);
    }
  };

  const handleSyncAllSocial = async () => {
    setSyncingId('social-all');
    try {
      const res = await apiCall('/api/admin/centers/sync-all-social', { method: 'POST' });
      if (res && res.success) {
        addToast(res.message);
        fetchCenters();
      } else {
        addToast(res?.error || 'Sync All Social failed', 'error');
      }
    } catch {
      addToast('Error syncing all centers with Meta API', 'error');
    } finally {
      setSyncingId(null);
    }
  };

  const handleOpenAdd = () => {
    setEditingCenter({
      name: '', short_name: '', tagline: '', district: 'Madurai', address: '',
      phone: '', phone_display: '', whatsapp: '', email: '', status_text: 'Opens 9 AM',
      timings: 'Mon - Sat: 9:00 AM - 7:00 PM', map_link: '', map_embed_url: '',
      rating: 0, review_count: 0, google_review_link: '', google_business_name: '',
      google_place_id: '',
      whatsapp_chat_url: '', instagram_url: '', instagram_handle: '', instagram_followers: '',
      facebook_url: '', facebook_handle: '', facebook_likes: '', head_trainer: '',
      about: '', highlights: [], batches: [], is_active: 1
    });
    setModalTab('basic');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingCenter.name) return alert('Center name is required');

    if (editingCenter.id) {
      await apiCall(`/api/admin/centers/${editingCenter.id}`, { method: 'PUT', body: editingCenter });
      addToast('Center updated successfully');
    } else {
      await apiCall('/api/admin/centers', { method: 'POST', body: editingCenter });
      addToast('New center created successfully');
    }
    setEditingCenter(null);
    fetchCenters();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this center?')) return;
    const res = await apiCall(`/api/admin/centers/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      addToast('Center deleted');
      fetchCenters();
    } else {
      addToast(res?.error || 'Failed to delete center', 'error');
    }
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><Building2 size={22} color="var(--admin-primary)" /> Franchise Centers Directory</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="admin-btn admin-btn-outline"
            onClick={handleSyncAllSocial}
            disabled={syncingId === 'social-all'}
            title="Sync Facebook & Instagram for all centers managed under your Meta account"
          >
            <RefreshCw size={15} className={syncingId === 'social-all' ? 'spin' : ''} />{' '}
            {syncingId === 'social-all' ? 'Syncing All...' : 'Sync All Social'}
          </button>
          <button className="admin-btn admin-btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add New Center
          </button>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>District</th>
              <th>Phone</th>
              <th>Google Rating</th>
              <th>Social Profile</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Loading centers...</td></tr>
            ) : centers.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>No centers created yet.</td></tr>
            ) : (
              centers.map(c => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>/center/{c.slug}</div>
                    {(c.head_trainer || c.headTrainer) && (
                      <div style={{ fontSize: '0.78rem', color: '#04724d', marginTop: 2 }}>
                        Head: {c.head_trainer || c.headTrainer}
                      </div>
                    )}
                  </td>
                  <td>{c.district}</td>
                  <td>{c.phone_display || c.phone}</td>
                  <td>{c.rating} ⭐ ({c.review_count || 0})</td>
                  <td>
                    <div style={{ fontSize: '0.8rem' }}>{c.instagram_handle || '-'}</div>
                  </td>
                  <td>
                    <span className={`status-pill ${c.is_active ? 'status-pill-green' : 'status-pill-red'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="admin-btn admin-btn-secondary" 
                      style={{ padding: '4px 8px', marginRight: '6px' }} 
                      onClick={() => handleSyncGoogle(c.id)}
                      disabled={syncingId === c.id}
                      title="Sync Google Reviews & Star Rating"
                    >
                      <RefreshCw size={12} className={syncingId === c.id ? "animate-spin" : ""} />
                      {syncingId === c.id ? 'Syncing...' : 'Sync Google'}
                    </button>
                    <button 
                      className="admin-btn admin-btn-secondary" 
                      style={{ padding: '4px 8px', marginRight: '6px' }} 
                      onClick={() => handleSyncSocial(c.id)}
                      disabled={syncingId === `social-${c.id}`}
                      title="Sync all Instagram & Facebook posts via Meta Token"
                    >
                      <RefreshCw size={12} className={syncingId === `social-${c.id}` ? "animate-spin" : ""} />
                      {syncingId === `social-${c.id}` ? 'Syncing...' : 'Sync Social'}
                    </button>
                    <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px', marginRight: '6px' }} onClick={() => { setEditingCenter(c); setModalTab('basic'); }}>
                      <Edit size={14} /> Edit
                    </button>
                    <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Center Edit / Create Modal */}
      {editingCenter && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingCenter.id ? `Edit ${editingCenter.name}` : 'Create New Center'}</h3>
              <button className="modal-close-btn" onClick={() => setEditingCenter(null)}><X size={20} /></button>
            </div>

            <div className="modal-tabs">
              <button type="button" className={`modal-tab-btn ${modalTab === 'basic' ? 'active' : ''}`} onClick={() => setModalTab('basic')}>Basic Info</button>
              <button type="button" className={`modal-tab-btn ${modalTab === 'location' ? 'active' : ''}`} onClick={() => setModalTab('location')}>Location &amp; Maps</button>
              <button type="button" className={`modal-tab-btn ${modalTab === 'social' ? 'active' : ''}`} onClick={() => setModalTab('social')}>Social &amp; Google Business</button>
              <button type="button" className={`modal-tab-btn ${modalTab === 'details' ? 'active' : ''}`} onClick={() => setModalTab('details')}>Details &amp; Curriculum</button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="modal-body">
                {modalTab === 'basic' && (
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Center Name *</label>
                      <input className="form-control" value={editingCenter.name} onChange={e => setEditingCenter({ ...editingCenter, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label>Short Name / Display Title</label>
                      <input className="form-control" value={editingCenter.short_name || ''} onChange={e => setEditingCenter({ ...editingCenter, short_name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Tagline</label>
                      <input className="form-control" value={editingCenter.tagline || ''} onChange={e => setEditingCenter({ ...editingCenter, tagline: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>District</label>
                      <input className="form-control" value={editingCenter.district || ''} onChange={e => setEditingCenter({ ...editingCenter, district: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Primary Phone</label>
                      <input className="form-control" value={editingCenter.phone || ''} onChange={e => setEditingCenter({ ...editingCenter, phone: e.target.value, phone_display: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input className="form-control" value={editingCenter.email || ''} onChange={e => setEditingCenter({ ...editingCenter, email: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Timings</label>
                      <input className="form-control" value={editingCenter.timings || ''} onChange={e => setEditingCenter({ ...editingCenter, timings: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Status Text (e.g., Opens 9 AM)</label>
                      <input className="form-control" value={editingCenter.status_text || ''} onChange={e => setEditingCenter({ ...editingCenter, status_text: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Head Trainer / Director (shown on Center page badge)</label>
                      <input
                        className="form-control"
                        value={editingCenter.head_trainer || editingCenter.headTrainer || ''}
                        onChange={e => setEditingCenter({
                          ...editingCenter,
                          head_trainer: e.target.value,
                          headTrainer: e.target.value
                        })}
                        placeholder="e.g. Mrs. R. Meenakshi (Master Abacus & NLP Trainer)"
                      />
                      <small style={{ color: '#64748b' }}>Updates the green “Head: …” badge on the public Center Details page.</small>
                    </div>
                  </div>
                )}

                {modalTab === 'location' && (
                  <div>
                    <div className="form-group">
                      <label>Google Place ID (from Place ID Finder tool)</label>
                      <input 
                        className="form-control" 
                        value={editingCenter.google_place_id || ''} 
                        onChange={e => setEditingCenter({ ...editingCenter, google_place_id: e.target.value })} 
                        placeholder="e.g. ChIJN1t_tDeuEmsRUsoyG83frY4" 
                      />
                      <small style={{ color: '#6b7280', display: 'block', marginTop: '4px' }}>
                        Used with your Google Places API Key to auto-fetch live parent reviews and star ratings.
                      </small>
                    </div>
                    <div className="form-group">
                      <label>Full Physical Address</label>
                      <textarea className="form-control" value={editingCenter.address || ''} onChange={e => setEditingCenter({ ...editingCenter, address: e.target.value })} rows={3} />
                    </div>
                    <div className="form-group">
                      <label>Google Maps Directions Link</label>
                      <input className="form-control" value={editingCenter.map_link || ''} onChange={e => setEditingCenter({ ...editingCenter, map_link: e.target.value })} placeholder="https://maps.app.goo.gl/..." />
                    </div>
                    <div className="form-group">
                      <label>Google Maps Embed URL</label>
                      <textarea className="form-control" value={editingCenter.map_embed_url || ''} onChange={e => setEditingCenter({ ...editingCenter, map_embed_url: e.target.value })} placeholder="https://maps.google.com/maps?q=..." rows={3} />
                    </div>
                  </div>
                )}

                {modalTab === 'social' && (
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Google Star Rating</label>
                      <input type="number" step="0.1" className="form-control" value={editingCenter.rating || 4.9} onChange={e => setEditingCenter({ ...editingCenter, rating: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Google Review Count</label>
                      <input type="number" className="form-control" value={editingCenter.review_count || 0} onChange={e => setEditingCenter({ ...editingCenter, review_count: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Instagram Profile URL</label>
                      <input className="form-control" value={editingCenter.instagram_url || ''} onChange={e => setEditingCenter({ ...editingCenter, instagram_url: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Instagram Handle (e.g. @brainobrain_madurai)</label>
                      <input className="form-control" value={editingCenter.instagram_handle || ''} onChange={e => setEditingCenter({ ...editingCenter, instagram_handle: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Instagram Followers (e.g. 744+)</label>
                      <input className="form-control" value={editingCenter.instagram_followers || ''} onChange={e => setEditingCenter({ ...editingCenter, instagram_followers: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Facebook Page URL</label>
                      <input className="form-control" value={editingCenter.facebook_url || ''} onChange={e => setEditingCenter({ ...editingCenter, facebook_url: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Facebook Handle (e.g. Brainobrain Madurai)</label>
                      <input className="form-control" value={editingCenter.facebook_handle || ''} onChange={e => setEditingCenter({ ...editingCenter, facebook_handle: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Facebook Likes (e.g. 1.2K+)</label>
                      <input className="form-control" value={editingCenter.facebook_likes || ''} onChange={e => setEditingCenter({ ...editingCenter, facebook_likes: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>YouTube Channel URL</label>
                      <input className="form-control" placeholder="https://www.youtube.com/@..." value={editingCenter.youtube_url || ''} onChange={e => setEditingCenter({ ...editingCenter, youtube_url: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>YouTube Channel Name / Handle (optional)</label>
                      <input className="form-control" placeholder="e.g. @brainobrainmadurai" value={editingCenter.youtube_handle || ''} onChange={e => setEditingCenter({ ...editingCenter, youtube_handle: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>WhatsApp Chat URL</label>
                      <input className="form-control" value={editingCenter.whatsapp_chat_url || ''} onChange={e => setEditingCenter({ ...editingCenter, whatsapp_chat_url: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Google Business Review Link</label>
                      <input className="form-control" value={editingCenter.google_review_link || ''} onChange={e => setEditingCenter({ ...editingCenter, google_review_link: e.target.value })} />
                    </div>
                  </div>
                )}

                {modalTab === 'details' && (
                  <div>
                    <div className="form-group">
                      <label>About This Center Description</label>
                      <textarea className="form-control" value={editingCenter.about || ''} onChange={e => setEditingCenter({ ...editingCenter, about: e.target.value })} rows={4} />
                    </div>
                    <div className="form-group">
                      <label>Key Highlights (one per line)</label>
                      <textarea
                        className="form-control"
                        value={Array.isArray(editingCenter.highlights) ? editingCenter.highlights.join('\n') : editingCenter.highlights || ''}
                        onChange={e => setEditingCenter({ ...editingCenter, highlights: e.target.value.split('\n').filter(Boolean) })}
                        rows={4}
                      />
                    </div>
                    <div className="form-group">
                      <label>Batches Schedule (one per line)</label>
                      <textarea
                        className="form-control"
                        value={Array.isArray(editingCenter.batches) ? editingCenter.batches.join('\n') : editingCenter.batches || ''}
                        onChange={e => setEditingCenter({ ...editingCenter, batches: e.target.value.split('\n').filter(Boolean) })}
                        rows={3}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingCenter(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Center</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. ENQUIRIES & LEADS MANAGER (Two Separate Sections on Same Page)
// ============================================================================
const EnquiriesManager = ({ addToast }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchEnquiries = async () => {
    setLoading(true);
    const data = await apiCall('/api/admin/enquiries');
    if (Array.isArray(data)) setEnquiries(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    await apiCall(`/api/admin/enquiries/${id}/status`, {
      method: 'PUT',
      body: { status: newStatus }
    });
    addToast(`Status updated to ${newStatus}`);
    fetchEnquiries();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    await apiCall(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    addToast('Inquiry deleted');
    fetchEnquiries();
  };

  const matchesFilters = (item) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (item.name || '').toLowerCase().includes(q) ||
      (item.phone || '').includes(searchTerm) ||
      (item.city || '').toLowerCase().includes(q) ||
      (item.email || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  };

  const isStudentRecord = (item) =>
    item.enquiry_type === 'student' ||
    (item.name || '').includes('[Student]') ||
    (item.email || '').startsWith('student_');

  const franchiseEnquiries = enquiries.filter(item => !isStudentRecord(item) && matchesFilters(item));
  const studentEnquiries = enquiries.filter(item => isStudentRecord(item) && matchesFilters(item));

  const formatStudentName = (rawName) =>
    String(rawName || '').replace(/\s*\[Student\]\s*/g, '').trim();

  const renderEnquiryTable = (rows, { isStudent }) => (
    <div className="admin-table-container">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>{isStudent ? 'Student Name & Age' : 'Name'}</th>
            <th>Phone</th>
            {!isStudent && <th>Email</th>}
            <th>City</th>
            <th>Address</th>
            <th>Message</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={isStudent ? 8 : 9} style={{ textAlign: 'center', padding: '20px' }}>Loading inquiries...</td></tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={isStudent ? 8 : 9} style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                No matching {isStudent ? 'student' : 'franchisee'} inquiries found.
              </td>
            </tr>
          ) : (
            rows.map(c => (
              <tr key={c.id}>
                <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '-'}</td>
                <td><strong>{isStudent ? formatStudentName(c.name) : c.name}</strong></td>
                <td>
                  <a href={`tel:${c.phone}`} style={{ color: 'var(--admin-primary)', textDecoration: 'none' }}>{c.phone || '-'}</a>
                </td>
                {!isStudent && <td>{c.email || '-'}</td>}
                <td>{c.city || '-'}</td>
                <td style={{ maxWidth: '180px' }}>{c.address || '-'}</td>
                <td style={{ maxWidth: '220px' }}>{c.message || '-'}</td>
                <td>
                  <select
                    className="form-control"
                    style={{ padding: '4px 8px', fontSize: '0.82rem', width: 'auto' }}
                    value={c.status || 'new'}
                    onChange={e => handleStatusChange(c.id, e.target.value)}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="enrolled">Enrolled</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(c.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Shared Filter Bar */}
      <div className="admin-panel" style={{ padding: '1rem 1.5rem' }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h3 className="panel-title"><MessageSquare size={22} color="var(--admin-primary)" /> Enquiries Overview</h3>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.88rem' }}>
              Separate tables for Franchisee Enquiries and Student Enquiries.
            </p>
          </div>
          <div className="panel-actions">
            <input
              className="form-control"
              placeholder="Search by name, phone, city..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ width: '240px' }}
            />
            <select className="form-control" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="enrolled">Enrolled</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 1: Franchisee Enquiry */}
      <section className="admin-panel">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">
              <Building2 size={20} color="var(--admin-primary)" /> Franchisee Enquiries ({franchiseEnquiries.length})
            </h3>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.86rem' }}>
              Partnership and franchise inquiries submitted from the website.
            </p>
          </div>
        </div>
        {renderEnquiryTable(franchiseEnquiries, { isStudent: false })}
      </section>

      {/* Section 2: Student Enquiry */}
      <section className="admin-panel">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">
              <GraduationCap size={20} color="var(--admin-primary)" /> Student Enquiries ({studentEnquiries.length})
            </h3>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.86rem' }}>
              Parent and student admission or free trial class inquiries.
            </p>
          </div>
        </div>
        {renderEnquiryTable(studentEnquiries, { isStudent: true })}
      </section>
    </div>
  );
};

// ============================================================================
// 7. GALLERY MANAGER
// ============================================================================
const GalleryManager = ({ addToast }) => {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchGallery = async () => {
    const data = await apiCall('/api/gallery');
    if (Array.isArray(data)) setImages(data);
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await apiCall('/api/gallery', {
        method: 'POST',
        body: formData
      });
      if (res && res.success) {
        addToast('Image uploaded to gallery!');
        fetchGallery();
      }
    } catch (err) {
      addToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageUrl) => {
    if (!window.confirm('Delete this gallery photo?')) return;
    await apiCall('/api/gallery', {
      method: 'DELETE',
      body: { imageUrl }
    });
    addToast('Image deleted');
    fetchGallery();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title"><ImageIcon size={22} color="var(--admin-primary)" /> Gallery Photos</h3>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.88rem' }}>
            Upload new photos from competitions, classroom activities, and events.
          </p>
        </div>

        <label className="admin-btn admin-btn-primary" style={{ cursor: 'pointer' }}>
          <Plus size={16} /> {uploading ? 'Uploading...' : 'Upload New Photo'}
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
        {images.map((img, idx) => (
          <div key={idx} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--admin-border)', background: '#fff' }}>
            <img src={resolveAssetUrl(img)} alt="Gallery" style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
            <button
              onClick={() => handleDelete(img)}
              className="admin-btn-danger"
              style={{
                position: 'absolute', top: '8px', right: '8px', border: 'none',
                borderRadius: '50%', width: '32px', height: '32px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
              }}
              title="Delete Photo"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 8. BLOGS MANAGER
// ============================================================================
const BlogsManager = ({ addToast }) => {
  const [blogs, setBlogs] = useState([]);
  const [editingBlog, setEditingBlog] = useState(null);

  const fetchBlogs = async () => {
    const data = await apiCall('/api/admin/blogs');
    if (Array.isArray(data)) setBlogs(data);
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingBlog.title) return alert('Title is required');

    if (editingBlog.id) {
      await apiCall(`/api/admin/blogs/${editingBlog.id}`, { method: 'PUT', body: editingBlog });
      addToast('Blog article updated');
    } else {
      await apiCall('/api/admin/blogs', { method: 'POST', body: editingBlog });
      addToast('Blog article created');
    }
    setEditingBlog(null);
    fetchBlogs();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return;
    await apiCall(`/api/admin/blogs/${id}`, { method: 'DELETE' });
    addToast('Blog post deleted');
    fetchBlogs();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><BookOpen size={22} color="var(--admin-primary)" /> Blog Posts & Articles</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditingBlog({ title: '', excerpt: '', body_html: '', cover_image_url: '', status: 'published' })}>
          <Plus size={16} /> Add New Article
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Date</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No blog articles found.</td></tr>
            ) : (
              blogs.map(b => (
                <tr key={b.id}>
                  <td>
                    {b.cover_image_url ? (
                      <img src={resolveAssetUrl(b.cover_image_url)} alt={b.title} className="admin-table-thumb" />
                    ) : (
                      <div className="admin-table-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                        <ImageIcon size={16} />
                      </div>
                    )}
                  </td>
                  <td><strong>{b.title}</strong></td>
                  <td>{new Date(b.created_at).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-pill ${b.status === 'published' ? 'status-pill-green' : 'status-pill-gray'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px', marginRight: '6px' }} onClick={() => setEditingBlog(b)}>
                      <Edit size={14} />
                    </button>
                    <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(b.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingBlog && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingBlog.id ? 'Edit Article' : 'New Article'}</h3>
              <button className="modal-close-btn" onClick={() => setEditingBlog(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Title</label>
                  <input className="form-control" value={editingBlog.title} onChange={e => setEditingBlog({ ...editingBlog, title: e.target.value })} required />
                </div>
                <ImageUploadField
                  label="Cover Image"
                  value={editingBlog.cover_image_url || ''}
                  onChange={url => setEditingBlog({ ...editingBlog, cover_image_url: url })}
                  addToast={addToast}
                />
                <div className="form-group">
                  <label>Short Excerpt</label>
                  <textarea className="form-control" rows={2} value={editingBlog.excerpt || ''} onChange={e => setEditingBlog({ ...editingBlog, excerpt: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Article Body Content</label>
                  <textarea className="form-control" rows={6} value={editingBlog.body_html || ''} onChange={e => setEditingBlog({ ...editingBlog, body_html: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingBlog(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Article</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 9. EVENTS MANAGER
// ============================================================================
const EventsManager = ({ addToast }) => {
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);

  const fetchEvents = async () => {
    const data = await apiCall('/api/admin/events');
    if (Array.isArray(data)) setEvents(data);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingEvent.title) return alert('Title is required');

    if (editingEvent.id) {
      await apiCall(`/api/admin/events/${editingEvent.id}`, { method: 'PUT', body: editingEvent });
      addToast('Event updated');
    } else {
      await apiCall('/api/admin/events', { method: 'POST', body: editingEvent });
      addToast('Event scheduled');
    }
    setEditingEvent(null);
    fetchEvents();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await apiCall(`/api/admin/events/${id}`, { method: 'DELETE' });
    addToast('Event deleted');
    fetchEvents();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><Calendar size={22} color="var(--admin-primary)" /> Events & Competitions</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditingEvent({ title: '', venue: '', starts_at: '', banner_url: '', description: '', status: 'published' })}>
          <Plus size={16} /> Add Event
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Venue</th>
              <th>Date</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No events scheduled yet.</td></tr>
            ) : (
              events.map(ev => (
                <tr key={ev.id}>
                  <td><strong>{ev.title}</strong></td>
                  <td>{ev.venue}</td>
                  <td>{ev.starts_at ? new Date(ev.starts_at).toLocaleDateString() : '-'}</td>
                  <td>
                    <span className={`status-pill ${ev.status === 'published' ? 'status-pill-green' : 'status-pill-gray'}`}>
                      {ev.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px', marginRight: '6px' }} onClick={() => setEditingEvent(ev)}>
                      <Edit size={14} />
                    </button>
                    <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(ev.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingEvent && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingEvent.id ? 'Edit Event' : 'Create Event'}</h3>
              <button className="modal-close-btn" onClick={() => setEditingEvent(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Event Title</label>
                  <input className="form-control" value={editingEvent.title} onChange={e => setEditingEvent({ ...editingEvent, title: e.target.value })} required />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Venue / Location</label>
                    <input className="form-control" value={editingEvent.venue || ''} onChange={e => setEditingEvent({ ...editingEvent, venue: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Start Date & Time</label>
                    <input className="form-control" value={editingEvent.starts_at || ''} onChange={e => setEditingEvent({ ...editingEvent, starts_at: e.target.value })} placeholder="YYYY-MM-DD HH:MM:SS" />
                  </div>
                </div>
                <ImageUploadField
                  label="Banner Image"
                  value={editingEvent.banner_url || ''}
                  onChange={url => setEditingEvent({ ...editingEvent, banner_url: url })}
                  addToast={addToast}
                />
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" rows={4} value={editingEvent.description || ''} onChange={e => setEditingEvent({ ...editingEvent, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingEvent(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 10. FAQS MANAGER
// ============================================================================
const FaqsManager = ({ addToast }) => {
  const [faqs, setFaqs] = useState([]);
  const [editingFaq, setEditingFaq] = useState(null);

  const fetchFaqs = async () => {
    const data = await apiCall('/api/faqs');
    if (Array.isArray(data)) setFaqs(data);
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingFaq.question || !editingFaq.answer) return alert('Question and Answer required');

    if (editingFaq.id) {
      await apiCall(`/api/admin/faqs/${editingFaq.id}`, { method: 'PUT', body: editingFaq });
      addToast('FAQ updated');
    } else {
      await apiCall('/api/admin/faqs', { method: 'POST', body: editingFaq });
      addToast('FAQ created');
    }
    setEditingFaq(null);
    fetchFaqs();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    await apiCall(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    addToast('FAQ removed');
    fetchFaqs();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><HelpCircle size={22} color="var(--admin-primary)" /> Frequently Asked Questions</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditingFaq({ question: '', answer: '', sort_order: faqs.length })}>
          <Plus size={16} /> Add FAQ
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {faqs.map(f => (
          <div key={f.id} style={{ padding: '16px', borderRadius: '10px', border: '1px solid var(--admin-border)', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: 1, marginRight: '20px' }}>
              <strong style={{ fontSize: '1rem', color: '#111827' }}>{f.question}</strong>
              <p style={{ margin: '6px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>{f.answer}</p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="admin-btn admin-btn-outline" style={{ padding: '6px 10px' }} onClick={() => setEditingFaq(f)}>
                <Edit size={14} />
              </button>
              <button className="admin-btn admin-btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(f.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingFaq && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editingFaq.id ? 'Edit FAQ' : 'Add FAQ'}</h3>
              <button className="modal-close-btn" onClick={() => setEditingFaq(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Question</label>
                  <input className="form-control" value={editingFaq.question} onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Answer</label>
                  <textarea className="form-control" rows={4} value={editingFaq.answer} onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Sort Order</label>
                  <input type="number" className="form-control" value={editingFaq.sort_order || 0} onChange={e => setEditingFaq({ ...editingFaq, sort_order: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingFaq(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save FAQ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 11. AWARDS MANAGER
// ============================================================================
const AwardsManager = ({ addToast }) => {
  const [awards, setAwards] = useState([]);
  const [editingAward, setEditingAward] = useState(null);

  const fetchAwards = async () => {
    const data = await apiCall('/api/admin/awards');
    if (Array.isArray(data)) setAwards(data);
  };

  useEffect(() => {
    fetchAwards();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingAward.title) return alert('Title is required');

    if (editingAward.id) {
      await apiCall(`/api/admin/awards/${editingAward.id}`, { method: 'PUT', body: editingAward });
      addToast('Award updated');
    } else {
      await apiCall('/api/admin/awards', { method: 'POST', body: editingAward });
      addToast('Award created');
    }
    setEditingAward(null);
    fetchAwards();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this award?')) return;
    await apiCall(`/api/admin/awards/${id}`, { method: 'DELETE' });
    addToast('Award deleted');
    fetchAwards();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><Award size={22} color="var(--admin-primary)" /> Awards & Honors</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditingAward({ title: '', award_date: '', description: '', icon: 'Award', image_url: '', sort_order: awards.length })}>
          <Plus size={16} /> Add Award
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '20px' }}>
        {awards.map(a => (
          <div key={a.id} className="stat-card" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '12px' }}>
              {a.image_url ? (
                <img src={resolveAssetUrl(a.image_url)} alt={a.title} style={{ width: '64px', height: '64px', objectFit: 'contain', borderRadius: '8px', background: '#f8fafc', padding: '4px', border: '1px solid #e2e8f0' }} />
              ) : (
                <div className="stat-icon-wrapper stat-icon-green">
                  <Award size={24} />
                </div>
              )}
              <div style={{ display: 'flex', gap: '6px' }}>
                <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px' }} onClick={() => setEditingAward(a)}>
                  <Edit size={14} />
                </button>
                <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(a.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {a.award_date && <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#04724d', marginBottom: '4px' }}>{a.award_date}</span>}
            <strong style={{ fontSize: '1.05rem', color: '#111827' }}>{a.title}</strong>
            <p style={{ color: '#6b7280', fontSize: '0.88rem', marginTop: '6px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.description}</p>
          </div>
        ))}
      </div>

      {editingAward && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h3>{editingAward.id ? 'Edit Award' : 'Add Award'}</h3>
              <button className="modal-close-btn" onClick={() => setEditingAward(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Award Title</label>
                  <input className="form-control" value={editingAward.title} onChange={e => setEditingAward({ ...editingAward, title: e.target.value })} required />
                </div>
                <ImageUploadField
                  label="Award Image / Trophy Photo"
                  value={editingAward.image_url || ''}
                  onChange={url => setEditingAward({ ...editingAward, image_url: url })}
                  addToast={addToast}
                />
                <div className="form-grid">
                  <div className="form-group">
                    <label>Award Date / Year</label>
                    <input className="form-control" placeholder="e.g. February 2026" value={editingAward.award_date || ''} onChange={e => setEditingAward({ ...editingAward, award_date: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Sort Order</label>
                    <input type="number" className="form-control" value={editingAward.sort_order ?? 0} onChange={e => setEditingAward({ ...editingAward, sort_order: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" rows={4} value={editingAward.description || ''} onChange={e => setEditingAward({ ...editingAward, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditingAward(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Award</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 11B. EMINENT PERSONALITIES MANAGER
// ============================================================================
const EminentManager = ({ addToast }) => {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const fetchItems = async () => {
    const data = await apiCall('/api/admin/eminent-personalities');
    if (Array.isArray(data)) setItems(data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.name || !editing.quote) return alert('Name and Quote are required');

    if (editing.id) {
      await apiCall(`/api/admin/eminent-personalities/${editing.id}`, { method: 'PUT', body: editing });
      addToast('Eminent personality updated');
    } else {
      await apiCall('/api/admin/eminent-personalities', { method: 'POST', body: editing });
      addToast('Eminent personality added');
    }
    setEditing(null);
    fetchItems();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this eminent personality?')) return;
    await apiCall(`/api/admin/eminent-personalities/${id}`, { method: 'DELETE' });
    addToast('Deleted');
    fetchItems();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><Users size={22} color="var(--admin-primary)" /> Views of Eminent Personalities</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditing({ name: '', role: '', image_url: '', quote: '', sort_order: items.length })}>
          <Plus size={16} /> Add Personality
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '20px' }}>
        {items.map(p => (
          <div key={p.id} className="social-post-card">
            <div className="social-card-img-wrap" style={{ height: '180px' }}>
              {p.image_url ? (
                <img src={resolveAssetUrl(p.image_url)} alt={p.name} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                  <Users size={36} />
                </div>
              )}
            </div>
            <div className="social-card-body">
              <strong style={{ fontSize: '1rem', color: '#111827' }}>{p.name}</strong>
              <span style={{ fontSize: '0.82rem', color: '#04724d', fontWeight: 600, marginBottom: '8px' }}>{p.role}</span>
              <p className="social-card-caption">{p.quote}</p>
              <div className="social-card-meta">
                <span>Order #{p.sort_order}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px' }} onClick={() => setEditing(p)}>
                    <Edit size={14} />
                  </button>
                  <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <h3>{editing.id ? 'Edit Personality' : 'Add Eminent Personality'}</h3>
              <button className="modal-close-btn" onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Name</label>
                    <input className="form-control" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Role / Designation</label>
                    <input className="form-control" value={editing.role || ''} onChange={e => setEditing({ ...editing, role: e.target.value })} />
                  </div>
                </div>
                <ImageUploadField
                  label="Personality Photo"
                  value={editing.image_url || ''}
                  onChange={url => setEditing({ ...editing, image_url: url })}
                  addToast={addToast}
                />
                <div className="form-group">
                  <label>Quote / View</label>
                  <textarea className="form-control" rows={4} value={editing.quote} onChange={e => setEditing({ ...editing, quote: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Sort Order</label>
                  <input type="number" className="form-control" value={editing.sort_order ?? 0} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Personality</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 11C. STUDENT TESTIMONIALS MANAGER
// ============================================================================
const TestimonialsManager = ({ addToast }) => {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const fetchItems = async () => {
    const data = await apiCall('/api/admin/student-testimonials');
    if (Array.isArray(data)) setItems(data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.name || !editing.quote) return alert('Name and Quote are required');

    if (editing.id) {
      await apiCall(`/api/admin/student-testimonials/${editing.id}`, { method: 'PUT', body: editing });
      addToast('Testimonial updated');
    } else {
      await apiCall('/api/admin/student-testimonials', { method: 'POST', body: editing });
      addToast('Testimonial added');
    }
    setEditing(null);
    fetchItems();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    await apiCall(`/api/admin/student-testimonials/${id}`, { method: 'DELETE' });
    addToast('Deleted');
    fetchItems();
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <h3 className="panel-title"><Quote size={22} color="var(--admin-primary)" /> Home Student Testimonials</h3>
        <button className="admin-btn admin-btn-primary" onClick={() => setEditing({ name: '', role: 'Student', avatar_url: '', quote: '', rating: 5, sort_order: items.length })}>
          <Plus size={16} /> Add Testimonial
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Student Name</th>
              <th>Role</th>
              <th>Quote</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No testimonials found.</td></tr>
            ) : (
              items.map(item => (
                <tr key={item.id}>
                  <td>
                    {item.avatar_url ? (
                      <img src={resolveAssetUrl(item.avatar_url)} alt={item.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                    ) : (
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={16} /></div>
                    )}
                  </td>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.role}</td>
                  <td style={{ maxWidth: '340px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.quote}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="admin-btn admin-btn-outline" style={{ padding: '4px 8px', marginRight: '6px' }} onClick={() => setEditing(item)}>
                      <Edit size={14} />
                    </button>
                    <button className="admin-btn admin-btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleDelete(item.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editing.id ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button className="modal-close-btn" onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Student Name</label>
                    <input className="form-control" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <input className="form-control" value={editing.role || 'Student'} onChange={e => setEditing({ ...editing, role: e.target.value })} />
                  </div>
                </div>
                <ImageUploadField
                  label="Student Photo"
                  value={editing.avatar_url || ''}
                  onChange={url => setEditing({ ...editing, avatar_url: url })}
                  addToast={addToast}
                />
                <div className="form-group">
                  <label>Testimonial Quote</label>
                  <textarea className="form-control" rows={4} value={editing.quote} onChange={e => setEditing({ ...editing, quote: e.target.value })} required />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Rating (1-5)</label>
                    <input type="number" min="1" max="5" className="form-control" value={editing.rating ?? 5} onChange={e => setEditing({ ...editing, rating: Number(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label>Sort Order</label>
                    <input type="number" className="form-control" value={editing.sort_order ?? 0} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary"><Save size={16} /> Save Testimonial</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 12. DISTRICTS MANAGER
// ============================================================================
const DistrictsManager = ({ addToast }) => {
  const [districts, setDistricts] = useState([]);
  const [newDistrictName, setNewDistrictName] = useState('');

  const fetchDistricts = async () => {
    const data = await apiCall('/api/districts');
    if (Array.isArray(data)) setDistricts(data);
  };

  useEffect(() => {
    fetchDistricts();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newDistrictName.trim()) return;
    await apiCall('/api/admin/districts', {
      method: 'POST',
      body: { name: newDistrictName.trim(), sort_order: districts.length }
    });
    setNewDistrictName('');
    addToast('District added');
    fetchDistricts();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this district?')) return;
    await apiCall(`/api/admin/districts/${id}`, { method: 'DELETE' });
    addToast('District deleted');
    fetchDistricts();
  };

  return (
    <div className="admin-panel" style={{ maxWidth: '700px' }}>
      <div className="panel-header">
        <h3 className="panel-title"><MapPin size={22} color="var(--admin-primary)" /> Franchise Districts</h3>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input 
          className="form-control" 
          placeholder="New district name (e.g. Dindigul)" 
          value={newDistrictName} 
          onChange={e => setNewDistrictName(e.target.value)} 
          required 
        />
        <button type="submit" className="admin-btn admin-btn-primary">
          <Plus size={16} /> Add District
        </button>
      </form>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {districts.map(d => (
          <div key={d.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: '#f3f4f6', borderRadius: '30px', fontSize: '0.92rem' }}>
            <span>{d.name}</span>
            <button 
              type="button" 
              onClick={() => handleDelete(d.id)} 
              style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 13. SITE SETTINGS MANAGER
// ============================================================================
const DEFAULT_HERO_SLIDES = [
  '/carousel_2.jpg',
  '/carousel_3.jpg',
  '/carousel_4.jpg',
  '/carousel_5.jpg'
];

const parseHeroSlides = (raw) => {
  if (Array.isArray(raw) && raw.length > 0) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // ignore invalid JSON
    }
  }
  return DEFAULT_HERO_SLIDES;
};

const SiteSettingsManager = ({ globalSettings, saveGlobalSettings, refreshSettings, addToast }) => {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (globalSettings) setFormData(globalSettings);
  }, [globalSettings]);

  const handleChange = (k, v) => {
    setFormData(prev => ({ ...prev, [k]: v }));
  };

  const heroSlides = parseHeroSlides(formData.hero_slides);

  const updateHeroSlides = (nextSlides) => {
    handleChange('hero_slides', JSON.stringify(nextSlides));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const success = await saveGlobalSettings(formData);
    if (success) {
      addToast('Site settings updated across entire website!');
      refreshSettings();
    } else {
      addToast('Failed to save settings', 'error');
    }
  };

  return (
    <div className="admin-panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title"><Settings size={22} color="var(--admin-primary)" /> Global Site Settings</h3>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.88rem' }}>
            These contact numbers, social links, and emails dynamically update the Navbar, Footer, and Floating Dock!
          </p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', margin: '0 0 1.25rem' }}>
          🖼️ Website Branding & Logo
        </h4>
        <div className="form-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label>Site Title</label>
            <input className="form-control" value={formData.site_title || ''} onChange={e => handleChange('site_title', e.target.value)} />
          </div>
          <ImageUploadField
            label="Website Logo"
            value={formData.logo_url || ''}
            onChange={url => handleChange('logo_url', url)}
            addToast={addToast}
            compact
          />
        </div>

        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '1.25rem' }}>
          📞 Contact Information
        </h4>
        <div className="form-grid">
          <div className="form-group">
            <label>Primary Phone Number</label>
            <input className="form-control" value={formData.phone || ''} onChange={e => handleChange('phone', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Primary Email Address</label>
            <input className="form-control" value={formData.email || ''} onChange={e => handleChange('email', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Address Line 1</label>
            <input className="form-control" value={formData.address_line1 || ''} onChange={e => handleChange('address_line1', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Address Line 2</label>
            <input className="form-control" value={formData.address_line2 || ''} onChange={e => handleChange('address_line2', e.target.value)} />
          </div>
          <div className="form-group">
            <label>City</label>
            <input className="form-control" value={formData.city || ''} onChange={e => handleChange('city', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Pincode</label>
            <input className="form-control" value={formData.pincode || ''} onChange={e => handleChange('pincode', e.target.value)} />
          </div>
        </div>

        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', margin: '2rem 0 1.25rem' }}>
          📱 Social Media Profiles & Verification
        </h4>
        <div className="form-grid">
          <div className="form-group">
            <label>WhatsApp Business Number</label>
            <input className="form-control" value={formData.whatsapp || ''} onChange={e => handleChange('whatsapp', e.target.value)} />
          </div>
          <div className="form-group">
            <label>WhatsApp Chat URL (with pre-filled greeting)</label>
            <input className="form-control" value={formData.whatsapp_chat_url || ''} onChange={e => handleChange('whatsapp_chat_url', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Instagram Profile URL</label>
            <input className="form-control" value={formData.instagram_url || ''} onChange={e => handleChange('instagram_url', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Instagram Handle (e.g. @brainobrain_madurai)</label>
            <input className="form-control" value={formData.instagram_handle || ''} onChange={e => handleChange('instagram_handle', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Instagram Followers (e.g. 744+)</label>
            <input className="form-control" value={formData.instagram_followers || ''} onChange={e => handleChange('instagram_followers', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Facebook Page URL</label>
            <input className="form-control" value={formData.facebook_url || ''} onChange={e => handleChange('facebook_url', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Facebook Handle (e.g. Brainobrain Madurai)</label>
            <input className="form-control" value={formData.facebook_handle || ''} onChange={e => handleChange('facebook_handle', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Facebook Likes (e.g. 1.2K+)</label>
            <input className="form-control" value={formData.facebook_likes || ''} onChange={e => handleChange('facebook_likes', e.target.value)} />
          </div>
        </div>

        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', margin: '2rem 0 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>🖼️ Home Page Hero Carousel Images</span>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            style={{ padding: '6px 12px', fontSize: '0.82rem' }}
            onClick={() => updateHeroSlides([...heroSlides, ''])}
          >
            <Plus size={14} /> Add Slide
          </button>
        </h4>
        <div className="form-grid" style={{ gap: '16px' }}>
          {heroSlides.map((slideUrl, idx) => (
            <div key={idx} style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '14px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ fontSize: '0.88rem', color: '#111827' }}>Slide {idx + 1}</strong>
                {heroSlides.length > 1 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                    onClick={() => updateHeroSlides(heroSlides.filter((_, i) => i !== idx))}
                    title="Remove Slide"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
              <ImageUploadField
                label="Carousel Image"
                value={slideUrl}
                onChange={(val) => {
                  const next = [...heroSlides];
                  next[idx] = val;
                  updateHeroSlides(next);
                }}
                addToast={addToast}
                compact
              />
            </div>
          ))}
        </div>

        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', margin: '2rem 0 1.25rem' }}>
          🔑 Google & Social API Integrations
        </h4>
        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Google Places API Key (Single key used for all 64 centers)</label>
            <input 
              className="form-control" 
              placeholder="e.g. AIzaSy..." 
              value={formData.google_places_api_key || ''} 
              onChange={e => handleChange('google_places_api_key', e.target.value)} 
            />
            <small style={{ color: '#6b7280', display: 'block', marginTop: '4px' }}>
              Paste your Google Places API Key here. Click "Save All Settings", and then you can click "Sync Google" in the Centers manager to auto-pull live parent reviews and star ratings.
            </small>
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Meta / Instagram Long-Lived Access Token (Optional for automatic live feed)</label>
            <input 
              className="form-control" 
              placeholder="e.g. EAA..." 
              value={formData.meta_access_token || ''} 
              onChange={e => handleChange('meta_access_token', e.target.value)} 
            />
            <small style={{ color: '#6b7280', display: 'block', marginTop: '4px' }}>
              From Meta for Developers. Used for automated background feed fetching.
            </small>
          </div>
        </div>

        <h4 style={{ color: 'var(--admin-primary)', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', margin: '2rem 0 1.25rem' }}>
          🗺️ Google Maps Embed
        </h4>
        <div className="form-group">
          <label>Embed iframe URL</label>
          <textarea className="form-control" rows={3} value={formData.google_maps_embed || ''} onChange={e => handleChange('google_maps_embed', e.target.value)} />
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="admin-btn admin-btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            <Save size={18} /> Save All Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminDashboard;
