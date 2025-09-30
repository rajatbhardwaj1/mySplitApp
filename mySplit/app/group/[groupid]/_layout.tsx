// frontend/app/group/[groupid]/_layout.tsx
// This file defines the layout for screens specific to a particular group.
// It acts as a nested Stack Navigator for expense, balance, and other group-specific views.

import React from 'react';
import { Stack } from 'expo-router';
import COLORS from '../../../constants/colors'; // Adjust path as needed

export default function SpecificGroupLayout() {
  return (
    <Stack
      screenOptions={{
        // Default header options for all screens within this group's stack
        headerShown: true, // IMPORTANT: Set to true to make headers visible by default
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.text,
        headerBackTitleVisible: false, // Hide back button text on iOS
      }}
    >
      {/* Defines the 'expenses' screen for a specific group */}
      <Stack.Screen name="expenses" options={{ headerTitle: 'Expenses' }} />
      
      {/* Defines the 'add expense' screen */}
      <Stack.Screen name="add-expense" options={{ headerTitle: 'Add Transaction' }} />
      
      {/* Defines the 'balances' screen */}
      <Stack.Screen name="balances" options={{ headerTitle: 'Balances' }} />
      
      {/* Defines the 'amount' (settlements) screen */}
      <Stack.Screen name="amount" options={{ headerTitle: 'Settlements' }} />
      
      {/* Defines the 'edit group' screen */}
      <Stack.Screen name="edit" options={{ headerTitle: 'Edit Group' }} />
      
      {/* Defines the dynamic expense ID route group (e.g., /group/[groupid]/[expenseid]/expense) */}
      <Stack.Screen name="[expenseid]" /> {/* This points to frontend/app/group/[groupid]/[expenseid]/_layout.tsx */}
    </Stack>
  );
}
