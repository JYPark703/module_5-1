'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { setOnUnauthorizedCallback, tokenUtils } from '@/utils/api';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Create context with undefined default
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Token key constant
const TOKEN_KEY = 'token';

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user info using the stored token
  const fetchUser = async (token: string): Promise<User | null> => {
    try {
      console.log('[AuthContext] Fetching user info...');
      const response = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('[AuthContext] /auth/me response status:', response.status);

      if (response.ok) {
        const userData: User = await response.json();
        console.log('[AuthContext] User data retrieved:', userData.username);
        return userData;
      }

      // Token is invalid or expired
      console.warn('[AuthContext] Token validation failed:', response.status);
      return null;
    } catch (error) {
      console.error('[AuthContext] Error fetching user:', error);
      return null;
    }
  };

  // Check authentication status on mount
  const checkAuth = useCallback(async () => {
    console.log('[AuthContext] Checking authentication...');
    setLoading(true);
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      console.log('[AuthContext] Token in localStorage:', !!token);

      if (token) {
        // Debug token info
        if (process.env.NODE_ENV === 'development') {
          tokenUtils.debug();
        }

        const userData = await fetchUser(token);
        if (userData) {
          setUser(userData);
          console.log('[AuthContext] User authenticated:', userData.username);
        } else {
          // Token is invalid, clear it
          console.warn('[AuthContext] Invalid token, removing from storage');
          localStorage.removeItem(TOKEN_KEY);
          setUser(null);
        }
      } else {
        console.log('[AuthContext] No token found');
        setUser(null);
      }
    } catch (error) {
      console.error('[AuthContext] Error during auth check:', error);
      setUser(null);
    } finally {
      setLoading(false);
      console.log('[AuthContext] Auth check completed');
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Set up 401 error handler
  useEffect(() => {
    setOnUnauthorizedCallback(() => {
      console.log('[AuthContext] 401 에러 발생 - 자동 로그아웃');
      setUser(null);
      router.push('/login');
    });
  }, [router]);

  // Login function
  const login = async (email: string, password: string): Promise<void> => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 401) {
        throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
      }
      throw new Error(errorData.detail || '로그인에 실패했습니다.');
    }

    const data: TokenResponse = await response.json();
    localStorage.setItem(TOKEN_KEY, data.access_token);

    // Fetch user info after successful login
    const userData = await fetchUser(data.access_token);
    if (userData) {
      setUser(userData);
      router.push('/dashboard');
    } else {
      throw new Error('사용자 정보를 가져오는데 실패했습니다.');
    }
  };

  // Register function with auto-login
  const register = async (
    username: string,
    email: string,
    password: string
  ): Promise<void> => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password }),
    });

    if (!response.ok && response.status !== 201) {
      const errorData = await response.json();
      if (response.status === 409) {
        throw new Error('이미 사용 중인 이메일 또는 사용자명입니다.');
      }
      throw new Error(errorData.detail || '회원가입에 실패했습니다.');
    }

    // Auto-login after successful registration
    await login(email, password);
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    router.push('/login');
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
