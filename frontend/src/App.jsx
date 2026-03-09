import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import UserLoginCard from './context/UserLoginCard';
import AdminLoginCard from './context/AdminLoginCard';
import RegisterCard from './context/RegisterCard';
import Dashboard from './pages/Dashboard';
import './index.css';

function App() {
  const { token } = useAuth();

  if (!token) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login/user" element={<div className="container"><UserLoginCard /></div>} />
        <Route path="/login/admin" element={<div className="container"><AdminLoginCard /></div>} />
        <Route path="/register" element={<div className="container"><RegisterCard /></div>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Logged-in
  return (
    <Routes>
      <Route path="/app" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}

export default App;
