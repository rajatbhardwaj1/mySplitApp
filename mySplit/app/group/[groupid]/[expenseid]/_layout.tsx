// frontend/app/group/[groupid]/[expenseid]/_layout.tsx
// This file defines the layout for screens specific to a particular expense.

import React from 'react';
import { Stack } from 'expo-router';
import COLORS from '../../../../constants/colors'; // Adjust path as needed

export default function SpecificExpenseLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.text,
        // headerBackTitleVisible: false,
      }}
    >
      {/* Defines the 'expense details' screen */}
      <Stack.Screen name="expense" options={{ headerTitle: 'Expense Details' }} />
      {/* Add other screens related to a specific expense here if needed (e.g., /edit-expense) */}
    </Stack>
  );
}
