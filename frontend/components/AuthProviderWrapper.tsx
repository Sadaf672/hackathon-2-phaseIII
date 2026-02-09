'use client';

import { ReactNode, createContext, useContext, useState, useEffect } from 'react';

// Define the auth context type
interface AuthContextType {
  user: any; // User object (could be typed more specifically)
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  loading: boolean;
}

// Create the auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth provider component
export default function AuthProviderWrapper({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing token on initial load
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token') || localStorage.getItem('better-auth-token');
    if (storedToken) {
      setToken(storedToken);
      // Optionally fetch user details here if needed
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      console.log('Attempting login with:', { email });
      console.log('API Base URL:', API_BASE_URL);

      const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Login response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const data = await response.json();
        console.log('Login successful, received token:', !!data.access_token);
        console.log('Full response data:', data);
        const accessToken = data.access_token;

        // Store the token
        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('better-auth-token', accessToken);

        setToken(accessToken);
        return true;
      } else {
        const errorData = await response.json().catch(() => response.text());
        console.error('Login failed with status:', response.status, 'and error:', errorData);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      console.error('Full error details:', error instanceof Error ? error.message : error);
      return false;
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      console.log('Attempting signup with:', { name, email });
      console.log('API Base URL:', API_BASE_URL);

      const response = await fetch(`${API_BASE_URL}/api/auth/sign-up`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      console.log('Signup response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const data = await response.json();
        console.log('Signup successful, received token:', !!data.access_token);
        console.log('Full response data:', data);
        const accessToken = data.access_token;

        // Store the token
        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('better-auth-token', accessToken);

        setToken(accessToken);
        return true;
      } else {
        const errorData = await response.json().catch(() => response.text());
        console.error('Signup failed with status:', response.status, 'and error:', errorData);
        return false;
      }
    } catch (error) {
      console.error('Signup error:', error);
      console.error('Full error details:', error instanceof Error ? error.message : error);
      return false;
    }
  };

  const logout = () => {
    // Remove the token from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('better-auth-token');

    setToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    signup,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}