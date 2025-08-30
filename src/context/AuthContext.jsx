import React, { createContext, useContext, useState, useEffect } from 'react';
import { logIn, signUp } from '../api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for a token in localStorage on initial app load
    const storedProfile = localStorage.getItem('profile');
    if (storedProfile) {
      setCurrentUser(JSON.parse(storedProfile));
    }
    setLoading(false);
  }, []);

  const loginUser = async (email, password) => {
    const { data } = await logIn({ email, password });
    localStorage.setItem('profile', JSON.stringify(data));
    setCurrentUser(data);
  };

  const signupUser = async (email, password) => {
    const { data } = await signUp({ email, password });
    localStorage.setItem('profile', JSON.stringify(data));
    setCurrentUser(data);
  };

  const logoutUser = () => {
    localStorage.removeItem('profile');
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    loginUser,
    signupUser,
    logoutUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}