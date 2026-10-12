import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Image as ImageIcon, Trash2, Edit3, Save } from 'lucide-react';
import { useContent } from '../../context/ContentContext';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('contacts');
  const [activePageTab, setActivePageTab] = useState('home');
  const [contacts, setContacts] = useState([]);
  const [images, setImages] = useState([]);
  const navigate = useNavigate();
  
  const { content, saveContent, loading } = useContent();
  const [editedContent, setEditedContent] = useState({});

  useEffect(() => {
    if (content) setEditedContent(content);
  }, [content]);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
    } else {
      fetchContacts();
      fetchImages();
    }
  }, [navigate]);

  const fetchContacts = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/contact');
      const data = await res.json();
      setContacts(data);
    } catch (err) {
      console.error('Failed to fetch contacts', err);
    }
  };

  const fetchImages = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/gallery');
      const data = await res.json();
      setImages(data);
    } catch (err) {
      console.error('Failed to fetch images', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      await fetch('http://localhost:3001/api/gallery', {
        method: 'POST',
        body: formData
      });
      fetchImages(); // refresh list
    } catch (err) {
      console.error('Failed to upload image', err);
    }
  };

  const handleDeleteImage = async (imageUrl) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    try {
      await fetch('http://localhost:3001/api/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl })
      });
      fetchImages(); // refresh list
    } catch (err) {
      console.error('Failed to delete image', err);
    }
  };

  const handleContentChange = (pageKey, fieldKey, value) => {
    setEditedContent(prev => ({
      ...prev,
      [pageKey]: {
        ...prev[pageKey],
        [fieldKey]: value
      }
    }));
  };

  const handleSaveContent = async () => {
    const success = await saveContent(editedContent);
    if (success) {
      alert('Content saved successfully!');
    } else {
      alert('Failed to save content.');
    }
  };

  return (
    <div className="page-container" style={{ padding: '2rem', minHeight: '100vh', backgroundColor: '#f9f9f9' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Admin Dashboard</h2>
          <button onClick={handleLogout} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#e25a53', color: 'white' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            className="btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: activeTab === 'contacts' ? '#077a48' : '#ccc' }}
            onClick={() => setActiveTab('contacts')}
          >
            <Users size={16} /> Enquiries (Find Center)
          </button>
          <button 
            className="btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: activeTab === 'content' ? '#077a48' : '#ccc' }}
            onClick={() => setActiveTab('content')}
          >
            <Edit3 size={16} /> Website Content
          </button>
          <button 
            className="btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: activeTab === 'gallery' ? '#077a48' : '#ccc' }}
            onClick={() => setActiveTab('gallery')}
          >
            <ImageIcon size={16} /> Gallery Images
          </button>
        </div>

        {/* Tab Content - Website Content */}
        {activeTab === 'content' && (
          <div className="glass p-6 rounded-xl">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Edit Website Content</h3>
              <button className="btn btn-accent" onClick={handleSaveContent} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Save size={16} /> Save Changes
              </button>
            </div>
            
            {loading ? <p>Loading content...</p> : (
              <div>
                {/* Content Sub-Tabs */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', borderBottom: '1px solid #ddd', paddingBottom: '1rem' }}>
                  {Object.keys(editedContent).map(pageKey => (
                    <button
                      key={pageKey}
                      onClick={() => setActivePageTab(pageKey)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: activePageTab === pageKey ? '#077a48' : '#e0e0e0',
                        color: activePageTab === pageKey ? 'white' : '#333',
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                        fontWeight: '600',
                        fontSize: '0.85rem'
                      }}
                    >
                      {pageKey} Page
                    </button>
                  ))}
                </div>

                {/* Form Fields for Active Page */}
                {activePageTab && editedContent[activePageTab] && (
                  <div style={{ padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fff' }}>
                    <h4 style={{ textTransform: 'capitalize', borderBottom: '2px solid #eee', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: '#077a48' }}>
                      {activePageTab} Page
                    </h4>
                    {Object.keys(editedContent[activePageTab]).map(fieldKey => (
                      <div key={fieldKey} style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', textTransform: 'capitalize', color: '#444' }}>
                          {fieldKey.replace(/([A-Z])/g, ' $1').trim()}
                        </label>
                        {editedContent[activePageTab][fieldKey].length > 50 ? (
                          <textarea 
                            value={editedContent[activePageTab][fieldKey]}
                            onChange={(e) => handleContentChange(activePageTab, fieldKey, e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', minHeight: '100px', fontFamily: 'inherit' }}
                          />
                        ) : (
                          <input 
                            type="text"
                            value={editedContent[activePageTab][fieldKey]}
                            onChange={(e) => handleContentChange(activePageTab, fieldKey, e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab Content - Contacts */}
        {activeTab === 'contacts' && (
          <div className="glass p-6 rounded-xl">
            <h3>Find Center Submissions</h3>
            <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd' }}>
                    <th style={{ padding: '10px' }}>Date</th>
                    <th style={{ padding: '10px' }}>Name</th>
                    <th style={{ padding: '10px' }}>Email</th>
                    <th style={{ padding: '10px' }}>Phone</th>
                    <th style={{ padding: '10px' }}>City</th>
                    <th style={{ padding: '10px' }}>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.length === 0 ? (
                    <tr><td colSpan="6" style={{ padding: '10px', textAlign: 'center' }}>No enquiries found.</td></tr>
                  ) : (
                    contacts.map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '10px' }}>{new Date(c.created_at).toLocaleString()}</td>
                        <td style={{ padding: '10px' }}>{c.name}</td>
                        <td style={{ padding: '10px' }}>{c.email}</td>
                        <td style={{ padding: '10px' }}>{c.phone}</td>
                        <td style={{ padding: '10px' }}>{c.city}</td>
                        <td style={{ padding: '10px' }}>{c.message}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content - Gallery */}
        {activeTab === 'gallery' && (
          <div className="glass p-6 rounded-xl">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Gallery Images</h3>
              <div>
                <label className="btn btn-accent" style={{ cursor: 'pointer' }}>
                  Upload New Image
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '2rem' }}>
              {images.map((src, index) => (
                <div key={index} style={{ position: 'relative', overflow: 'hidden', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                  <img src={src} alt="Gallery item" style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                  <button 
                    onClick={() => handleDeleteImage(src)}
                    style={{ position: 'absolute', top: '5px', right: '5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', padding: '5px', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
