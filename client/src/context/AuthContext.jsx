import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('kg_token');
    const u = localStorage.getItem('kg_user');
    if (token && u) setUser(JSON.parse(u));
  }, []);

  async function login(email, password) {
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('kg_token', data.token);
      localStorage.setItem('kg_user', JSON.stringify(data.user));
      setUser(data.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.response?.data?.error || e.message };
    } finally {
      setLoading(false);
    }
  }

  async function signup(payload) {
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/signup', payload);
      localStorage.setItem('kg_token', data.token);
      localStorage.setItem('kg_user', JSON.stringify(data.user));
      setUser(data.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.response?.data?.error || e.message };
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('kg_token');
    localStorage.removeItem('kg_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
