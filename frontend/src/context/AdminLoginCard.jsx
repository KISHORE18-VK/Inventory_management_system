import { useState } from 'react';
import { useAuth } from './AuthContext';
import { API_BASE } from '../config';

function AdminLoginCard() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupKey, setSetupKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim() || !setupKey.trim()) {
      setError('Email, password, and setup key are required');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-ADMIN-SETUP-TOKEN': setupKey },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Admin login failed');
      }
      login(data.access_token, data.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card" role="group" aria-labelledby="admin-login-title">
      <h2 id="admin-login-title" className="auth-title">Admin Login</h2>
      <p className="auth-subtitle">Use your admin credentials</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input placeholder="Admin Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} aria-label="Admin Email" className="auth-input" />
        </div>
        <div className="form-group">
          <input placeholder="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} aria-label="Password" className="auth-input" />
        </div>
        <div className="form-group">
          <input placeholder="Admin Setup Key" type="text" value={setupKey} onChange={(e) => setSetupKey(e.target.value)} disabled={busy} aria-label="Admin Setup Key" className="auth-input" />
        </div>
        {error && <p className="auth-error">{error}</p>}
        <div className="auth-actions">
          <button type="submit" className="auth-btn" disabled={busy}>{busy ? 'Signing in...' : 'Admin Login'}</button>
        </div>
      </form>
    </div>
  );
}
export default AdminLoginCard;
