// frontend/app/(auth)/_layout.tsx
// This file defines the layout for the authentication route group.
// All screens within the `(auth)` directory will use this layout.

import React from 'react';
import { Stack } from 'expo-router';
import COLORS from '../../constants/colors'; // Adjust path as needed

export default function AuthLayout() {
  return (
    // Stack Navigator for the authentication flow
    <Stack
      screenOptions={{
        headerShown: false, // Hide the header for all authentication screens
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      {/* Define the signin screen within this auth stack */}
      <Stack.Screen name="signin" />
    </Stack>
  );
}
