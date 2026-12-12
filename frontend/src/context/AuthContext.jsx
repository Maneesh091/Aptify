import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

// Provides global auth session state, OTP registration, avatar updates, and login/logout.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const res = await api('/auth/login', { method: 'POST', body: credentials });
    setUser(res.user);
    return res.user;
  }

  async function requestRegisterOtp(payload) {
    return api('/auth/register/request-otp', { method: 'POST', body: payload });
  }

  async function verifyRegisterOtp(payload) {
    const res = await api('/auth/register/verify-otp', { method: 'POST', body: payload });
    setUser(res.user);
    return res.user;
  }

  async function uploadAvatar(file) {
    const res = await fetch('/api/auth/avatar', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': file.type },
      body: file,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`);
    setUser(data.user);
    return data.user;
  }

  async function removeAvatar() {
    const data = await api('/auth/avatar', { method: 'DELETE' });
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, requestRegisterOtp, verifyRegisterOtp, uploadAvatar, removeAvatar, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
