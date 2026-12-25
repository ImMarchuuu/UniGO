'use client';

import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost, isApiError } from '@/lib/api-client';
import type {
  AuthMeResponse,
  AuthUser,
  LogoutResponse,
  ProfileMeResponse,
  UserProfile,
} from '@/types/auth';

export const AUTH_QUERY_KEYS = {
  all: ['auth'] as const,
  me: ['auth', 'me'] as const,
  profileMe: ['profiles', 'me'] as const,
};

export interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  needsOnboarding: boolean;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchAuthMe(): Promise<AuthUser | null> {
  try {
    const response = await apiGet<AuthMeResponse>('/api/v1/auth/me');
    return response.data?.user ?? null;
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      return null;
    }
    throw error;
  }
}

async function fetchProfileMe(): Promise<UserProfile | null> {
  try {
    const response = await apiGet<ProfileMeResponse>('/api/v1/profiles/me');
    return response.data?.profile ?? null;
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 404)) {
      return null;
    }
    throw error;
  }
}

export interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();

  const authMeQuery = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: fetchAuthMe,
    staleTime: 60 * 1000,
    retry: false,
  });

  const user = authMeQuery.data ?? null;

  const profileMeQuery = useQuery<UserProfile | null>({
    queryKey: AUTH_QUERY_KEYS.profileMe,
    queryFn: fetchProfileMe,
    enabled: Boolean(user),
    staleTime: 60 * 1000,
    retry: false,
  });

  const profile = user ? (profileMeQuery.data ?? null) : null;

  const refreshAuth = useCallback(async () => {
    const refreshedUser = await queryClient.fetchQuery({
      queryKey: AUTH_QUERY_KEYS.me,
      queryFn: fetchAuthMe,
      staleTime: 0,
    });

    if (refreshedUser) {
      await queryClient.fetchQuery({
        queryKey: AUTH_QUERY_KEYS.profileMe,
        queryFn: fetchProfileMe,
        staleTime: 0,
      });
    } else {
      queryClient.setQueryData<UserProfile | null>(AUTH_QUERY_KEYS.profileMe, null);
    }
  }, [queryClient]);

  const logout = useCallback(async () => {
    try {
      await apiPost<LogoutResponse>('/api/v1/auth/logout');
    } catch (error) {
      if (!(isApiError(error) && error.status === 401)) {
        throw error;
      }
    } finally {
      queryClient.setQueryData<AuthUser | null>(AUTH_QUERY_KEYS.me, null);
      queryClient.setQueryData<UserProfile | null>(AUTH_QUERY_KEYS.profileMe, null);
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.all });
    }
  }, [queryClient]);

  const isLoading =
    authMeQuery.isPending || (Boolean(user) && profileMeQuery.isPending);
  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === 'admin';
  const needsOnboarding = Boolean(user && profile && !profile.onboardingCompletedAt);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isLoading,
      isAuthenticated,
      isAdmin,
      needsOnboarding,
      logout,
      refreshAuth,
    }),
    [
      user,
      profile,
      isLoading,
      isAuthenticated,
      isAdmin,
      needsOnboarding,
      logout,
      refreshAuth,
    ]
  );

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
