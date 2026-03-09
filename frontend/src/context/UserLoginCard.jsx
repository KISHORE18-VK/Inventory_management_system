import { useState } from 'react';
import { useAuth } from './AuthContext';
import { API_BASE } from '../config';

function UserLoginCard() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Login failed');
      }
      login(data.access_token, data.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card" role="group" aria-labelledby="user-login-title">
      <h2 id="user-login-title" className="auth-title">User Login</h2>
      <p className="auth-subtitle">Sign in to continue</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input placeholder="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} aria-label="Email" className="auth-input" />
        </div>
        <div className="form-group">
          <input placeholder="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} aria-label="Password" className="auth-input" />
        </div>
        {error && <p className="auth-error">{error}</p>}
        <div className="auth-actions">
          <button type="submit" className="auth-btn" disabled={busy}>{busy ? 'Signing in...' : 'Login'}</button>
        </div>
      </form>
    </div>
  );
}
export default UserLoginCard;
