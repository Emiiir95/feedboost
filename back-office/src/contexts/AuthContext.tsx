import { useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import React, { createContext, PropsWithChildren, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { configureAxios } from '@/configs/axios';
import { UserRole } from '@/configs/constants';

export type UserType = {
  userId: string;
  role: string;
  email: string;
  permissions?: string[];
};

type AuthContextType = {
  user: UserType | null;
  isReady: boolean;
  saveToken: (accessToken: string, refreshToken: string) => void;
  clearUser: () => void;
};

const initialContext: AuthContextType = {
  user: null,
  isReady: false,
  saveToken: () => {},
  clearUser: () => {},
};

// Defensive decode: a malformed `at` cookie must not crash app init — yield null instead of throwing.
const decodeUser = (accessToken: string): UserType | null => {
  try {
    return jwtDecode(accessToken) as UserType;
  } catch {
    return null;
  }
};

const getInitialUser = (): UserType | null => {
  const accessToken = Cookies.get('at');
  if (!accessToken) {
    return null;
  }
  return decodeUser(accessToken);
};

export const AuthContext = createContext<AuthContextType>(initialContext);

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  // we are setting it to true because we are initializing the user at first render with the getInitialUser function
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isReady, _setIsReady] = useState(true);
  const [user, setUser] = useState<UserType | null>(getInitialUser());
  const isAxiosConfigured = useRef(false);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const clearUser = useCallback(() => {
    Cookies.remove('at');
    Cookies.remove('rt');

    setUser(null);

    queryClient.removeQueries();
    navigate('/login');
  }, [queryClient, navigate]);

  const saveToken = useCallback((accessToken: string, refreshToken: string) => {
    Cookies.set('at', accessToken);
    Cookies.set('rt', refreshToken);

    const jwt = decodeUser(accessToken);

    setUser(
      jwt
        ? {
            userId: jwt.userId,
            email: jwt.email,
            permissions: jwt.permissions,
            role: jwt.role,
          }
        : null
    );
  }, []);

  if (!isAxiosConfigured.current) {
    configureAxios({
      onRefreshError: () => {
        clearUser();
      },
      translate: t,
    });

    isAxiosConfigured.current = true;
  }

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      saveToken,
      clearUser,
      isReady,
    }),
    [user, saveToken, clearUser, isReady]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('AuthContext must be within AuthProvider');
  }

  return context;
};

export const isAdmin = (role?: string) => role === UserRole.ADMIN;
export const isEditor = (role?: string) => role === UserRole.EDITOR;
export const isAtLeastEditor = (role?: string) => role === UserRole.ADMIN || role === UserRole.EDITOR;
