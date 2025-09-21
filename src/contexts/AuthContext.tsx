'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { account } from '@/lib/appwrite';
import { Models, OAuthProvider } from 'appwrite';

interface AuthContextType {
  user: Models.User<Models.Preferences> | null;
  loading: boolean;
  login: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    // Only check auth status if we're in the browser and Appwrite is initialized
    if (typeof window !== 'undefined' && account) {
      checkAuthStatus();
    } else {
      setLoading(false);
    }
  }, []);

  const checkAuthStatus = async () => {
    // Skip auth check during build time
    if (typeof window === 'undefined' || !account) {
      setLoading(false);
      return;
    }
    
    try {
      const currentUser = await account.get();
      setUser(currentUser);
    } catch {
      // User is not logged in
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    if (!account) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      // Use Google OAuth
      await account.createOAuth2Session(
        OAuthProvider.Google,
        `${window.location.origin}/auth/success`, // success redirect
        `${window.location.origin}/auth/failure`, // failure redirect
      );
    } catch (error) {
      console.error('Google OAuth failed:', error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (!account) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      await account.createEmailPasswordSession(email, password);
      // Refresh user state
      const currentUser = await account.get();
      setUser(currentUser);
    } catch (error) {
      console.error('Email login failed:', error);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    if (!account) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      await account.create('unique()', email, password, name);
      // Automatically log in after signup
      await loginWithEmail(email, password);
    } catch (error) {
      console.error('Signup failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    if (!account) {
      return;
    }
    
    try {
      await account.deleteSession('current');
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithEmail, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
