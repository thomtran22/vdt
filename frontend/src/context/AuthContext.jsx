import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data);
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    checkLoginStatus();
  }, []);

  const login = async (username, password) => {
    try {
      const tokenResponse = await api.post('/auth/tokens', { username, password });
      const { accessToken } = tokenResponse.data;
      localStorage.setItem('token', accessToken);

      const profileResponse = await api.get('/auth/profile');
      setUser(profileResponse.data);
      localStorage.setItem('user', JSON.stringify(profileResponse.data));

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Tên đăng nhập hoặc mật khẩu không chính xác';
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
