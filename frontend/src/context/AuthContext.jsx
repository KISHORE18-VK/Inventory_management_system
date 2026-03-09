import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [role, setRole] = useState('user');

  useEffect(() => {
    const t = localStorage.getItem('token');
    const r = localStorage.getItem('role');
    if (t) setToken(t);
    if (r) setRole(r);
  }, []);

  const login = (t, r = 'user') => {
    setToken(t);
    setRole(r);
    localStorage.setItem('token', t);
    localStorage.setItem('role', r);
  };

  const logout = () => {
    setToken(null);
    setRole('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  };

  const isAdmin = role === 'admin';
  const authHeaders = useMemo(() => (token ? { Authorization: `Bearer ${token}` } : {}), [token]);

  return (
    <AuthContext.Provider value={{ token, role, isAdmin, authHeaders, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
