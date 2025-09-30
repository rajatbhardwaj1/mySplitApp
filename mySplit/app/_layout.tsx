// frontend/app/_layout.tsx
// This is the root layout for the entire Expo Router application.
// It sets up the authentication context and defines the main navigation stack.

import React, { useEffect } from 'react';
import { Stack, useRouter, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // Import StatusBar for status bar control
import { AuthProvider, useAuth } from '../context/AuthContext';
import COLORS from '../constants/colors';
import { usePathname } from 'expo-router'; // Import usePathname hook

// Prevent the splash screen from auto-hiding before AuthContext is ready.
SplashScreen.preventAutoHideAsync();

/**
 * LayoutWithAuth component:
 * This component handles the initial redirection logic based on authentication status.
 * It ensures that users are sent to the correct starting screen (auth or main app).
 */
function LayoutWithAuth() {
  const { user, isLoading } = useAuth(); // Get user and loading state from AuthContext
  const router = useRouter(); // Get router instance for programmatic navigation
  const currentPath = usePathname(); // Get the current URL path

  console.log("LayoutWithAuth: current path =", currentPath);

  // Effect to handle initial redirection based on authentication status
  // This useEffect runs whenever 'user', 'isLoading', 'router', or 'currentPath' changes.
  useEffect(() => {
    // Only proceed once authentication loading is complete.
    if (!isLoading) {
      // Hide the splash screen once loading is complete, regardless of path.
      SplashScreen.hideAsync();

      // Only perform redirection if the current path is the root ('/').
      // This ensures that if the user lands directly on /auth/signin or /(tabs)/home,
      // the root layout doesn't force a redirect again.
      if (currentPath === '/') {
        console.log("still rendering it ");
        if (user) {
          // If user is authenticated and at the root, navigate to the home tabs.
          router.replace('/(tabs)/home');
        } else {
          // If user is NOT authenticated and at the root, navigate to the sign-in screen.
          router.replace('/auth/signin');
        }
      }
      else 
      {
      }
    }
  }, [user, isLoading, router, currentPath]); // Dependencies: re-run when user, isLoading, router, or currentPath changes

  // While authentication status is loading, return null.
  // The SplashScreen will be visible during this time due to SplashScreen.preventAutoHideAsync().
  if (isLoading) {
    console.log("LayoutWithAuth: isLoading is TRUE, returning null.");
    return null;
  }

  // If isLoading is false, then we render the main Stack navigator.
  // The useEffect above has already handled the initial navigation if currentPath was '/'.
  console.log("LayoutWithAuth: isLoading is FALSE, rendering Stack.");
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Hide header for all top-level navigators defined here
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      {/* Defines the authentication route group.
          This corresponds to the 'frontend/app/auth/' directory. */}
      <Stack.Screen name="auth" />
      
      {/* Defines the main application tabs route group.
          This corresponds to the 'frontend/app/(tabs)/' directory. */}
      <Stack.Screen name="(tabs)" />

      {/* Defines the group management route group.
          This corresponds to the 'frontend/app/group/' directory.
          It will use 'frontend/app/group/_layout.tsx' as its layout. */}
      <Stack.Screen name="group" />
    </Stack>
  );
}

/**
 * RootLayout component:
 * This is the entry point for the entire application's layout.
 * It wraps the main content with the AuthProvider to make authentication context available globally.
 */
export default function RootLayout() {
  return (
    // AuthProvider makes the authentication state accessible to all child components
    <AuthProvider>
      <StatusBar style="light" />
      <LayoutWithAuth />
    </AuthProvider>
  );
}
