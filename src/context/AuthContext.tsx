
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types.js';

interface AdminStatus {
  adminCount: number;
  maxAdmins: number;
  allowsFirstAdminSetup: boolean;
  allowsInviteRegistration: boolean;
  adminLimitReached: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isGuest: boolean;
  adminStatus: AdminStatus | null;
  showGuestModal: boolean;
  setShowGuestModal: (show: boolean) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: any) => Promise<{ success: boolean; message?: string; email?: string; emailSent?: boolean }>;
  resendVerification: (email: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshAdminStatus: () => Promise<void>;
  updateCurrentUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('pinktech_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('pinktech_token')
  );

  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [showGuestModal, setShowGuestModal] = useState<boolean>(false);

  const fetchAdminStatus = async () => {
    try {
      const res = await fetch('/api/auth/admin-status');
      const data = await res.json();

      if (data.success) {
        setAdminStatus(data);
      }
    } catch (e) {
      console.warn('Could not fetch admin status:', e);
    }
  };

  useEffect(() => {
    fetchAdminStatus();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, isAdminPortal: false }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Login failed',
        };
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('pinktech_user', JSON.stringify(data.user));
      localStorage.setItem('pinktech_token', data.token);

      await fetchAdminStatus();

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message,
      };
    }
  };

  const adminLogin = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, isAdminPortal: true }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Invalid administrator credentials. Please try again.',
        };
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('pinktech_user', JSON.stringify(data.user));
      localStorage.setItem('pinktech_token', data.token);

      await fetchAdminStatus();

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message,
      };
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!token) {
      return { success: false, message: 'Not authenticated' };
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Failed to update password',
        };
      }

      if (user) {
        const updated = { ...user, mustChangePassword: false };
        setUser(updated);
        localStorage.setItem('pinktech_user', JSON.stringify(updated));
      }

      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message,
      };
    }
  };

  // Register a customer without automatically logging them in.
  const register = async (userData: any) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Registration failed',
        };
      }

      return {
        success: true,
        message: data.message || 'Registration successful. Please check your email to verify your account.',
        email: data.email || userData.email,
        emailSent: data.emailSent,
      };
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message,
      };
    }
  };

  // Request another verification email.
  const resendVerification = async (email: string) => {
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Could not resend verification email.',
        };
      }

      return {
        success: true,
        message: data.message || 'If your account requires verification, a verification email will be sent.',
      };
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message,
      };
    }
  };

  const updateCurrentUser = (userData: Partial<User>) => {
    if (!user) return;

    const updated = { ...user, ...userData };
    setUser(updated);
    localStorage.setItem('pinktech_user', JSON.stringify(updated));
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('pinktech_user');
    localStorage.removeItem('pinktech_token');
  };

  const isAuthenticated = !!user && !!token;
  const isAdmin = isAuthenticated && user?.role === 'admin';
  const isGuest = !isAuthenticated;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isGuest,
        adminStatus,
        showGuestModal,
        setShowGuestModal,
        login,
        adminLogin,
        changePassword,
        register,
        resendVerification,
        logout,
        refreshAdminStatus: fetchAdminStatus,
        updateCurrentUser,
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
