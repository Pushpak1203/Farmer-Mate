import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('auth');
        if (saved) {
          const { user: u, token: t } = JSON.parse(saved);
          setUser(u); setToken(t);
          api.setToken(t);
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      setUser(res.user);
      setToken(res.token);
      api.setToken(res.token);
      await AsyncStorage.setItem('auth', JSON.stringify(res));
    } catch (error) {
      // Re-throw with proper error structure
      throw error;
    }
  };

  const register = async (payload) => {
    try {
      const res = await api.post('/auth/register', payload);
      if (res.token) {
        setUser(res.user);
        setToken(res.token);
        api.setToken(res.token);
        await AsyncStorage.setItem('auth', JSON.stringify(res));
      }
      return res;
    } catch (error) {
      // Re-throw with proper error structure
      throw error;
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    api.setToken(null);
    await AsyncStorage.removeItem('auth');
  };

  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


