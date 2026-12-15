import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  fetchCurrentUser,
  sendPhoneOtp as apiSendPhoneOtp,
  verifyPhoneOtp as apiVerifyPhoneOtp
} from '../api';

const TOKEN_STORAGE_KEY = 'sfit_auth_token';
const USER_STORAGE_KEY = 'sfit_auth_user';

const AuthContext = createContext({
  user: null,
  token: null,
  loading: false,
  isAuthenticated: false,
  sendPhoneOtp: async () => ({}),
  verifyPhoneOtp: async () => ({}),
  signOut: () => {}
});

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value == null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStorage(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => {
    const raw = readStorage(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(readStorage(TOKEN_STORAGE_KEY)));

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
    writeStorage(TOKEN_STORAGE_KEY, null);
    writeStorage(USER_STORAGE_KEY, null);
  }, []);

  useEffect(() => {
    let active = true;
    const storedToken = readStorage(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setLoading(false);
      return undefined;
    }

    fetchCurrentUser(storedToken)
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        writeStorage(USER_STORAGE_KEY, JSON.stringify(profile));
      })
      .catch((err) => {
        if (!active) return;
        if (err && (err.status === 401 || err.status === 403)) {
          signOut();
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [signOut]);

  const sendPhoneOtp = useCallback(async (phoneNumber) => {
    return await apiSendPhoneOtp(phoneNumber);
  }, []);

  const verifyPhoneOtp = useCallback(async (phoneNumber, otp) => {
    const res = await apiVerifyPhoneOtp(phoneNumber, otp);
    if (res.token && res.user) {
      setToken(res.token);
      setUser(res.user);
      writeStorage(TOKEN_STORAGE_KEY, res.token);
      writeStorage(USER_STORAGE_KEY, JSON.stringify(res.user));
    }
    return res;
  }, []);

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        sendPhoneOtp,
        verifyPhoneOtp,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
