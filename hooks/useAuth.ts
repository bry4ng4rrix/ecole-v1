'use client';

import { useState, useEffect, useCallback } from 'react';
import { User } from '@/lib/types';
import { authStorage, userStorage } from '@/lib/storage';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth on mount
  useEffect(() => {
    const currentUser = authStorage.getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const foundUser = userStorage.getByEmail(email);
      
      if (!foundUser) {
        throw new Error('Utilisateur introuvable');
      }

      if (foundUser.password !== password) {
        throw new Error('Mot de passe incorrect');
      }

      authStorage.setCurrentUser(foundUser);
      setUser(foundUser);
      return foundUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authStorage.logout();
    setUser(null);
  }, []);

  const signup = useCallback(async (userData: Omit<User, 'id' | 'matricule' | 'dateCreation'>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const existingUser = userStorage.getByEmail(userData.email);
      if (existingUser) {
        throw new Error('Cet email est déjà utilisé');
      }

      const newUser: User = {
        ...userData,
        id: Math.random().toString(36).substr(2, 9),
        matricule: `${userData.role.toUpperCase()}-${Date.now()}`,
        dateCreation: new Date().toISOString(),
      };

      userStorage.add(newUser);
      authStorage.setCurrentUser(newUser);
      setUser(newUser);
      return newUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    user,
    isLoading,
    login,
    logout,
    signup,
    isAuthenticated: !!user,
  };
};
