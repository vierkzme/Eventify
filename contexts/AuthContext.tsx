
import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { User, Role, Gender } from '../types';
import { authAPI, usersAPI, getAuthToken, removeAuthToken } from '../services/api';

interface CustomerData {
    age: number;
    gender: Gender;
    city: string;
    province: string;
    country: string;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password?: string) => Promise<User>;
  logout: () => void;
  register: (name: string, email: string, role: Role, password?: string, customerData?: Partial<CustomerData>) => Promise<User>;
  updateUser: (userId: string, updates: Partial<User>) => Promise<void>;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Check for existing auth token on mount
  useEffect(() => {
    const checkAuthToken = async () => {
      const token = getAuthToken();
      if (token && !user) {
        try {
          // Try to get current user info from token
          // For now, we'll just clear invalid tokens
          // In a real app, you'd validate the token with the server
          setLoading(false);
        } catch (error) {
          removeAuthToken();
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    checkAuthToken();
  }, [user]);

  // Load users (admin and promoters need access for buyer lists)
  const loadUsers = useCallback(async () => {
    if (user?.role === 'Administrator' || user?.role === 'Promotor Konser') {
      try {
        const fetchedUsers = await usersAPI.getAll();
        setUsers(fetchedUsers);
      } catch (error) {
        console.error('Failed to load users:', error);
      }
    }
  }, [user?.role]);

  const login = useCallback(async (email: string, password?: string): Promise<User> => {
    try {
      const response = await authAPI.login(email, password || '');
      setUser(response.user);
      return response.user;
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }, []);

  const logout = useCallback(() => {
    authAPI.logout();
    setUser(null);
    setUsers([]);
  }, []);

  const register = useCallback(async (name: string, email: string, role: Role, password?: string, customerData: Partial<CustomerData> = {}): Promise<User> => {
    try {
      const userData = {
        name,
        email,
        password: password || '',
        role,
        ...customerData,
      };

      const response = await authAPI.register(userData);
      setUser(response.user);
      return response.user;
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  }, []);

  const updateUser = useCallback(async (userId: string, updates: Partial<User>): Promise<void> => {
    try {
      const response = await usersAPI.update(userId, updates);

      // Update users list
      setUsers(currentUsers =>
        currentUsers.map(u =>
          u.id === userId ? response.user : u
        )
      );

      // If updating current user, update user state
      if (user?.id === userId) {
        setUser(response.user);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Update failed');
    }
  }, [user?.id]);
  
  const resetPassword = useCallback(async (email: string, newPassword: string): Promise<void> => {
    try {
      await authAPI.resetPassword(email, newPassword);
    } catch (error: any) {
      throw new Error(error.message || 'Password reset failed');
    }
  }, []);

  // Load users when user changes to admin or promoter
  useEffect(() => {
    if (user?.role === 'Administrator' || user?.role === 'Promotor Konser') {
      loadUsers();
    }
  }, [user?.role, loadUsers]);

  return (
    <AuthContext.Provider value={{ user, users, login, logout, register, updateUser, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};