// frontend/app/group/[groupid]/edit.tsx
// Placeholder screen for editing group details.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import COLORS from '../../../constants/colors'; // Adjust path as needed

export default function EditGroupScreen() {
  const { groupid } = useLocalSearchParams<{ groupid: string }>(); // Get groupid from URL

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: 'Edit Group', // Changed header title
          headerBackVisible: true,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
        }}
      />
      <View style={styles.container}>
        <Text style={styles.text}>Edit Group: {groupid}</Text>
        <Text style={styles.subText}> (Functionality to be implemented)</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
});