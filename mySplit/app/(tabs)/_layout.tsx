// frontend/app/(tabs)/_layout.tsx
// This file defines the layout and options for the tab navigation in your app.

import { Tabs } from 'expo-router';
import COLORS from '../../constants/colors'; // Adjust path as needed
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Hide the header for tab screens
        tabBarStyle: {
          backgroundColor: COLORS.boxes, // Or a darker shade for the tab bar
          borderTopWidth: 0,
          elevation: 0, // Remove shadow on Android
          bottom: 16, // Position the tab bar slightly above the bottom edge
        },
        tabBarActiveTintColor: COLORS.buttons,
        tabBarInactiveTintColor: COLORS.text,
        tabBarLabelStyle: {
          fontSize: 12, // Font size for tab labels
        },
      }}
    >
      {/* Home Tab Screen */}
      <Tabs.Screen
        name="home" // Corresponds to frontend/app/(tabs)/home.tsx
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Home',
        }}
      />
      {/* Profile Tab Screen */}
      <Tabs.Screen
        name="profile" // Corresponds to frontend/app/(tabs)/profile.tsx
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Profile',
        }}
      />
    </Tabs>
  );
}
