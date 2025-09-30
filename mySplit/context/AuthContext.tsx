// frontend/context/AuthContext.tsx
// This file defines the authentication context for the frontend.
// It manages user state, authentication token, and handles login/logout operations,
// persisting data using AsyncStorage.

import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';
// Import custom types for User and AuthContextType
import { User, AuthContextType } from '../types'; 

/**
 * Default value for the AuthContext.
 * This is used when the context is created and provides initial types for consumers.
 * Login/logout functions are no-ops by default.
 */
const defaultAuthContext: AuthContextType = {
  user: null,
  token: null,
  isLoading: true,
  login: async () => {}, 
  logout: async () => {}, 
};

// Create the AuthContext with the defined AuthContextType
export const AuthContext = createContext<AuthContextType>(defaultAuthContext);

/**
 * Props interface for AuthProvider.
 * @property {ReactNode} children The child components that will consume the context.
 */
interface AuthProviderProps {
  children: ReactNode;
}

/**
 * AuthProvider component manages the authentication state of the application.
 * It loads/saves user data and token from AsyncStorage and handles routing based on auth state.
 * @param {AuthProviderProps} { children } The child components to be wrapped by the provider.
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  // State to hold the authenticated user object (or null if not authenticated)
  const [user, setUser] = useState<User | null>(null);
  // State to hold the authentication token
  const [token, setToken] = useState<string | null>(null);
  // State to indicate if the authentication data is still loading from storage
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Expo Router hooks for navigation and segment checking
  const router = useRouter();
  const segments = useSegments();

  /**
   * Effect to load authentication data from AsyncStorage on component mount.
   * Sets user and token states and updates isLoading.
   */
  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('token');
        if (storedUser && storedToken) {
          // Parse stored user data back into User type
          setUser(JSON.parse(storedUser) as User);
          setToken(storedToken);
        }
      } catch (error) {
        console.error('Failed to load auth data from AsyncStorage', error);
      } finally {
        console.log("setting is loading equal to false ");
        setIsLoading(false); // Mark loading as complete regardless of success or failure
      }
    };
    loadAuthData();
  }, []); // Empty dependency array means this runs once on mount

  /**
   * Effect to handle routing based on authentication state.
   * Redirects users to appropriate screens (home if logged in, sign-in if not).
   */
  useEffect(() => {
    // Only run routing logic once loading is complete
    if (!isLoading) {
      // Check if the current route is within the authentication group
      const inAuthGroup = segments[0] === 'auth';

      if (user && !inAuthGroup) {
        // User is logged in and not in the auth group, redirect to home
        // router.replace('/(tabs)/home');
      } else if (!user && inAuthGroup) {
        // User is not logged in and is in the auth group, allow them to stay (e.g., sign-in page)
      } else if (!user && !inAuthGroup) {
        // User is not logged in and not in the auth group, redirect to sign-in
        // router.replace('/auth/signin');
      }
    }
  }, [user, isLoading, segments, router]); // Dependencies: user, loading state, current route segments, router instance

  /**
   * Logs in a user. Stores user data and token, then redirects to home.
   * @param {User} userData The user object to be stored.
   * @param {string} userToken The authentication token to be stored.
   */
  const login = async (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    await AsyncStorage.setItem('token', userToken);
    router.replace('/(tabs)/home');
  };

  /**
   * Logs out the current user. Clears user data and token, then redirects to sign-in.
   */
  const logout = async () => {
    setUser(null);
    setToken(null);
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
    router.replace('/auth/signin');
  };

  // The value provided to consumers of this context
  const contextValue: AuthContextType = { user, token, isLoading, login, logout };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to easily consume the AuthContext.
 * @returns {AuthContextType} The authentication context value.
 */
export const useAuth = () => useContext(AuthContext);
