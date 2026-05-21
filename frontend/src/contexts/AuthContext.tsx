"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import type { Profile } from '@/types/types';
import { API_BASE_URL } from '@/services/api';

interface User {
  id: string;
  email: string;
  role?: 'admin' | 'ops_admin' | 'super_admin' | 'user' | 'student';
  username?: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (username: string, email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signInWithPhone: (phone: string) => Promise<{ error: Error | null }>;
  verifyPhoneOTP: (phone: string, otp: string) => Promise<{ error: Error | null }>;
  verifyEmailOTP: (email: string, otp: string) => Promise<{ error: Error | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: Error | null }>;
  confirmPasswordReset: (email: string, otp: string, newPassword: string) => Promise<{ error: Error | null }>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Removed local API_BASE_URL redundancy

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      // Best Practice: Check if we have persistent user data before hitting the backend
      // This avoids unnecessary 401 "Unauthorized" errors in the console for guest users.
      const storedUser = localStorage.getItem('user_data');
      if (!storedUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // In cookie-based auth, we verify with the backend if the session is still valid
        const res = await fetch(`${API_BASE_URL}/users/profile`, {
          credentials: 'include',
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          setProfile(userData);
          localStorage.setItem('user_data', JSON.stringify(userData));
        } else {
          // If backend says unauthorized, clear local state
          setUser(null);
          setProfile(null);
          localStorage.removeItem('user_data');
        }
      } catch (error) {
        console.error('Session check failed:', error);
        // Fallback to localStorage parsing for safety
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setProfile(parsedUser);
        } catch (e) {
          localStorage.removeItem('user_data');
        }
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for 401 events from the API service
    const handleUnauthorized = () => {
      setUser(null);
      setProfile(null);
      localStorage.removeItem('user_data');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/users?id=${user.id}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const updatedData = await res.json();
        const newUserState = { ...user, ...updatedData };
        setUser(newUserState);
        setProfile(newUserState);
        localStorage.setItem('user_data', JSON.stringify(newUserState));
      }
    } catch (error) {
      console.error("Failed to refresh profile", error);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('user_data', JSON.stringify(data.user));
      setUser(data.user);
      setProfile(data.user);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (username: string, email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username, 
          email, 
          password_hash: password, // Match backend snake_case
          full_name: username      // Match backend snake_case
        })
      });
      
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Failed to parse JSON response:", text);
        throw new Error("Server returned invalid response. Please check backend CORS and HTTPS.");
      }

      if (!res.ok) throw new Error(data.message || 'Registration failed');

      console.log("Registration successful, OTP sent:", data.message);
      // We don't set user state here anymore. User must verify OTP first.
      return { error: null };
    } catch (error) {
      console.error("Sign up error:", error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('user_data');
    setUser(null);
    setProfile(null);
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: any) => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/auth/google_login`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: tokenResponse.access_token }),
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Google Login failed');

        localStorage.setItem('user_data', JSON.stringify(data.user));
        setUser(data.user);
        setProfile(data.user);
        setLoading(false);
      } catch (error: any) {
        setLoading(false);
        console.error('Google Auth Error:', error);
        window.dispatchEvent(new CustomEvent('auth:login_failed', { detail: error.message }));
      }
    },
    onError: (errorResponse: any) => {
      console.error('Google Login Failed:', errorResponse);
      window.dispatchEvent(new CustomEvent('auth:login_failed', { detail: 'Google Popup failed to open or was closed.' }));
    }
  });

  const signInWithGoogle = async () => {
    try {
      googleLogin();
      return { error: null }; // Note: Actual result is handled via events/state since googleLogin is fire-and-forget
    } catch (e: any) {
      return { error: e };
    }
  };

  const verifyEmailOTP = async (email: string, otp: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify_otp`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');

      localStorage.setItem('user_data', JSON.stringify(data.user));
      setUser(data.user);
      setProfile(data.user);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot_password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to send reset email');
      }
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const confirmPasswordReset = async (email: string, otp: string, newPassword: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset_password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, new_password: newPassword })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to reset password');
      }
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signInWithPhone = async () => ({ error: new Error('Not implemented') });
  const verifyPhoneOTP = async () => ({ error: new Error('Not implemented') });
  const resetPassword = async () => ({ error: new Error('Use requestPasswordReset instead') });

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
      signInWithGoogle,
      signInWithPhone,
      verifyPhoneOTP,
      verifyEmailOTP,
      requestPasswordReset,
      confirmPasswordReset,
      resetPassword
    }}>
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
