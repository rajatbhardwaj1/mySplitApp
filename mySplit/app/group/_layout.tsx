// frontend/app/group/_layout.tsx
// This file defines the base layout for all routes within the 'group' directory.
// It acts as a nested Stack Navigator for group-related screens.

import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Stack } from 'expo-router';
import COLORS from '../../constants/colors'; // Adjust path as needed

export default function GroupBaseLayout() {
  console.log('GroupBaseLayout reached');
  return (
    // The Stack Navigator for nested group screens.
    // We keep this as a direct Stack export for simplicity and common practice.
    <Stack
      screenOptions={{
        // Default options for all screens in this stack.
        // Individual Stack.Screens can override these.
        headerShown: false, // Hide header by default for children of this stack
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      {/* Defines the 'new group' screen */}
      <Stack.Screen 
        name="new" 
        options={{ 
          presentation: 'modal',
          headerShown: true, // Explicitly show header for the 'new' screen
          headerTitle: 'New Group', // Set the title for the header
          headerBackVisible: true, // Show the back button
          headerStyle: { backgroundColor: COLORS.background }, // Set header background color
          headerTintColor: COLORS.text, // Set header text/icon color
        }} 
      />
      
      {/* Defines the dynamic group ID route group (e.g., /group/[groupid]/expenses) */}
      {/* This points to frontend/app/group/[groupid]/_layout.tsx */}
      <Stack.Screen name="[groupid]" /> 
    </Stack>
  );
}

// Removed styles as the outer View is no longer present in this version.
// If you need common styles for screens within this stack, apply them directly to Stack.Screen contentStyle
// or within the individual screen components.
