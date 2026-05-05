import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, userApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap: check stored token ──────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        if (storedToken) {
          setToken(storedToken);
          const res = await userApi.getMe();
          setUser(res.data);
        }
      } catch {
        // Token invalid or expired — clear it
        await AsyncStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const saveSession = useCallback(async (newToken, newUser) => {
    await AsyncStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  // ── Auth actions ────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    await saveSession(res.data.token, res.data.user);
    return res.data;
  }, [saveSession]);

  const register = useCallback(async (formData) => {
    const res = await authApi.register(formData);
    return res.data; // { userId, email } — user has not yet verified email
  }, []);

  const socialLogin = useCallback(async (firebaseData) => {
    const res = await authApi.socialLogin(firebaseData);
    await saveSession(res.data.token, res.data.user);
    return res.data;
  }, [saveSession]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  // After OTP verification — token comes back from verifyOTP response,
  // saved by VerifyOTPScreen; this just refreshes the local user object.
  const refreshUser = useCallback(async () => {
    try {
      const res = await userApi.getMe();
      setUser(res.data);
    } catch { /* ignore */ }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, socialLogin, logout, updateUser, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
