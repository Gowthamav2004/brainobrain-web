import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { API_URL } from '../../config/api';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const isEmail = username.includes('@');
    try {
      const res = await fetch(isEmail ? `${API_URL}/api/auth/login` : `${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEmail ? { email: username, password } : { username, password })
      });
      const data = await res.json();

      if (data.success && data.token) {
        localStorage.setItem('adminToken', data.token);
        if (data.user) localStorage.setItem('adminUser', JSON.stringify(data.user));
        navigate('/admin/dashboard');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Cannot reach the server. In the backend folder, run npm start, then try again.');
    }
  };

  return (
    <div className="page-container flex-center" style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="glass p-8 rounded-xl" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="flex-center flex-column mb-6" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="icon-wrapper green-bg mb-4"><Lock /></div>
          <h2 className="text-center">Admin Login</h2>
        </div>
        
        {error && <div style={{ color: 'red', textAlign: 'center', marginBottom: '1rem' }}>{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group mb-4">
            <input 
              type="text" 
              placeholder="Email or username" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              required 
              style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
            />
          </div>
          <div className="form-group mb-6">
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
              style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
            />
          </div>
          <button type="submit" className="btn btn-accent w-100" style={{ width: '100%' }}>Login</button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
