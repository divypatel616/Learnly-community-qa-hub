import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('learnly_token');
    const savedUser = localStorage.getItem('learnly_user');

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('learnly_token');
        localStorage.removeItem('learnly_user');
      }
      // Verify token is still valid
      API.get('/auth/me')
        .then(res => {
          const userData = res.data.user;
          setUser(userData);
          localStorage.setItem('learnly_user', JSON.stringify(userData));
        })
        .catch(() => {
          localStorage.removeItem('learnly_token');
          localStorage.removeItem('learnly_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('learnly_token', token);
    localStorage.setItem('learnly_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('learnly_token');
    localStorage.removeItem('learnly_user');
    setUser(null);
  };

  const updateUser = (userData) => {
    localStorage.setItem('learnly_user', JSON.stringify(userData));
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
