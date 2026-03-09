import { useState } from 'react';
import { API_BASE } from '../config';
import { useAuth } from './AuthContext';

export default function RegisterCard() {
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('Name, email, and password are required');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), password: form.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Registration failed');
      }
      if (data.access_token) {
        login(data.access_token, data.role || 'user');
        return;
      }
      setSuccessMsg('Account created. Please check your email to verify your account.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card" role="group" aria-labelledby="register-title">
      <h2 id="register-title" className="auth-title">Create your account</h2>
      <p className="auth-subtitle">It takes less than a minute</p>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <input name="name" placeholder="Full Name" type="text" value={form.name} onChange={onChange} disabled={busy} aria-label="Full Name" className="auth-input" />
        </div>
        <div className="form-group">
          <input name="email" placeholder="Email" type="email" autoComplete="email" value={form.email} onChange={onChange} disabled={busy} aria-label="Email" className="auth-input" />
        </div>
        <div className="form-group">
          <input name="password" placeholder="Password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} disabled={busy} aria-label="Password" className="auth-input" />
        </div>
        <div className="form-group">
          <input name="confirmPassword" placeholder="Confirm Password" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={onChange} disabled={busy} aria-label="Confirm Password" className="auth-input" />
        </div>
        {error && <p className="auth-error">{error}</p>}
        {successMsg && <p className="auth-success">{successMsg}</p>}
        <div className="auth-actions">
          <button type="submit" className="auth-btn" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
        </div>
      </form>
    </div>
  );
}
