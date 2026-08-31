import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('jwt_token') || null);
  const [loading, setLoading] = useState(true);

  // Validate stored token on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('jwt_token');
      if (storedToken) {
        try {
          const userData = await getMe();
          setUser(userData);
          setToken(storedToken);
        } catch (error) {
          console.error("Token verification failed:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await loginUser({ email, password });
      const { token: newToken, user: userData } = data;
      
      localStorage.setItem('jwt_token', newToken);
      setToken(newToken);
      setUser(userData);
      toast.success(`Welcome back, ${userData.name}!`);
      return data;
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      throw new Error(message);
    }
  };

  const register = async (name, email, password, role = 'STAFF') => {
    try {
      const data = await registerUser({ name, email, password, role });
      const { token: newToken, user: userData } = data;

      localStorage.setItem('jwt_token', newToken);
      setToken(newToken);
      setUser(userData);
      toast.success(`Account registered successfully as ${userData.role}!`);
      return data;
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Registration failed. Try again.';
      toast.error(message);
      throw new Error(message);
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
