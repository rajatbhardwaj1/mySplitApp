// frontend/app/(tabs)/profile.tsx
// This component displays the user's profile information,
// fetching the name from the authentication context.

import React from 'react';
import { Text, View, StyleSheet, Image } from 'react-native';
import COLORS from '../../constants/colors'; // Import color constants
import { useAuth } from '../../context/AuthContext'; // Import the custom useAuth hook

export default function ProfileScreen() {
  // Access the user object from the authentication context
  const { user } = useAuth();
  console.log('profile ')
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Profile</Text>
      
      {/* Profile Image - using a placeholder for now */}
      <Image 
        source={{
          uri: 'https://placehold.co/150x150/0D0D0D/FFFFFF?text=User', // Placeholder image
        }}
        style={styles.profileImage}
      />

      {/* User Information Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        {/* Display the logged-in user's name, or 'Guest' if not available */}
        <Text style={styles.value}>{user?.name || 'Guest'}</Text>
      </View>
      {/* You can add more user details here as your User model expands */}
      {/* Example:
      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email || 'N/A'}</Text>
      </View>
      */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    paddingTop: 60,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 30,
    textAlign: 'center',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 30,
    borderWidth: 2,
    borderColor: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.boxes, // Using COLORS.boxes for consistency
    width: "80%",
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15, // Added margin for spacing if multiple cards
  },
  label: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
});
