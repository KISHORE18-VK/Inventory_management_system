import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="container">
      <h1>Inventory Management</h1>
      <div className="forms-grid">
        <div className="card auth-card">
          <h2 className="auth-title">User Login</h2>
          <p className="auth-subtitle">Access your account</p>
          <Link className="auth-btn" to="/login/user" style={{ display: 'inline-block', textAlign: 'center' }}>Go to User Login</Link>
        </div>
        <div className="card auth-card">
          <h2 className="auth-title">Admin Login</h2>
          <p className="auth-subtitle">For administrators</p>
          <Link className="auth-btn" to="/login/admin" style={{ display: 'inline-block', textAlign: 'center' }}>Go to Admin Login</Link>
        </div>
        <div className="card auth-card">
          <h2 className="auth-title">Register</h2>
          <p className="auth-subtitle">Create a new user account</p>
          <Link className="auth-btn" to="/register" style={{ display: 'inline-block', textAlign: 'center' }}>Create Account</Link>
        </div>
      </div>
    </div>
  );
}
