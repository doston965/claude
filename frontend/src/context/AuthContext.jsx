import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../services/api';

/**
 * Authentication context.
 *
 * Holds the decoded user + raw token, exposes login/logout, and restores the
 * session from localStorage on mount (so a refresh keeps the user signed in).
 * Token expiry is validated client-side; the backend remains the security
 * source of truth and will reject expired tokens with 401 regardless.
 */
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { id, username, role }
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount.
  useEffect(() => {
    const stored = localStorage.getItem('token');
    if (stored) {
      try {
        const decoded = jwtDecode(stored);
        if (decoded.exp * 1000 > Date.now()) {
          setToken(stored);
          setUser({ id: decoded.id, username: decoded.username, role: decoded.role });
          api.defaults.headers.common.Authorization = `Bearer ${stored}`;
        } else {
          localStorage.removeItem('token');
        }
      } catch {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken) => {
    const decoded = jwtDecode(newToken);
    localStorage.setItem('token', newToken);
    api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
    setToken(newToken);
    setUser({ id: decoded.id, username: decoded.username, role: decoded.role });
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common.Authorization;
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
