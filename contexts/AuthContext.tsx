import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, healthCheck, tokenStorage } from '../services/api';

interface User {
  id: string;
  username: string;
  email: string;
  display_name?: string;
  profile_pic?: string;
  bio?: string;
  avatar?: string;
  is_verified?: boolean;
  is_active?: boolean;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
  followers_count?: number;
  following_count?: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isConnected: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  retryConnection: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [authTrigger, setAuthTrigger] = useState(0); // Add trigger for state updates

  // Check authentication status on app load
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Force re-render when auth state changes
  useEffect(() => {
    console.log('🔄 Auth state changed - isAuthenticated:', isAuthenticated, 'User:', user?.username);
  }, [isAuthenticated, user, authTrigger]);

  const checkAuthStatus = async () => {
    try {
      console.log('🔍 Checking authentication status...');
      const token = await tokenStorage.getToken();
      
      if (token) {
        console.log('🔐 Token found, validating...');
        try {
          const response = await authAPI.validateToken();
          setUser(response.user);
          setIsAuthenticated(true);
          setIsConnected(true);
          console.log('✅ Token validated, user authenticated:', response.user.username);
        } catch (validationError: any) {
          console.log('❌ Token validation failed, clearing token');
          await tokenStorage.removeToken();
          setIsAuthenticated(false);
          setUser(null);
          setIsConnected(false);
        }
      } else {
        console.log('❌ No token found, user not authenticated');
        setIsAuthenticated(false);
        setUser(null);
        setIsConnected(false);
      }
    } catch (error) {
      console.error('❌ Error checking auth status:', error);
      setIsAuthenticated(false);
      setUser(null);
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Removed debounced function to prevent loops

  const login = async (email: string, password: string) => {
    try {
      console.log('🔐 Starting login process...');
      const response = await authAPI.login({ email, password });
      
      // Store token securely
      await tokenStorage.setToken(response.token);
      console.log('🔐 Token stored, updating user state...');
      
      // Set user data and authentication state
      setUser(response.user);
      setIsAuthenticated(true);
      setIsConnected(true);
      
      // Trigger state update
      setAuthTrigger(prev => prev + 1);
      
      console.log('✅ Login successful:', response.user.username);
      console.log('🔄 Authentication state updated - isAuthenticated:', true);
      console.log('👤 User state updated:', response.user.username);
      
      // Force a small delay to ensure state updates are processed
      await new Promise(resolve => setTimeout(resolve, 100));
      console.log('⏱️ State update delay completed');
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      const response = await authAPI.register({ username, email, password });
      
      // Store token securely
      await tokenStorage.setToken(response.token);
      
      // Set user data and authentication state
      setUser(response.user);
      setIsAuthenticated(true);
      setIsConnected(true);
      
      // Trigger state update
      setAuthTrigger(prev => prev + 1);
      
      console.log('✅ Registration successful:', response.user.username);
    } catch (error) {
      console.error('❌ Registration failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Remove token securely
      await tokenStorage.removeToken();
      
      // Clear user data and authentication state
      setUser(null);
      setIsAuthenticated(false);
      setIsConnected(false);
      
      // Trigger state update
      setAuthTrigger(prev => prev + 1);
      
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout failed:', error);
    }
  };

  const retryConnection = async () => {
    try {
      console.log('🔄 Retrying connection...');
      setIsConnected(false);
      
      // Test connection by making a health check
      const isHealthy = await healthCheck();
      if (isHealthy) {
        setIsConnected(true);
        console.log('✅ Connection restored');
      } else {
        setIsConnected(false);
        console.log('❌ Health check failed');
      }
    } catch (error) {
      console.error('❌ Connection retry failed:', error);
      setIsConnected(false);
    }
  };

  // Removed testConnection to prevent loops

  const value = {
    user,
    isAuthenticated,
    isLoading,
    isConnected,
    login,
    register,
    logout,
    retryConnection,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 