// frontend/app/(tabs)/home.tsx
// This component displays a list of groups fetched from the backend.
// It also handles user logout and navigation to create new groups.

import React, { useState, useEffect, useCallback } from "react";
import { Text, View, StyleSheet, TouchableOpacity, FlatList, Dimensions, ActivityIndicator, Alert } from "react-native";
import { useRouter, useFocusEffect } from "expo-router"; // useFocusEffect is crucial for refetching when screen is active
import { Entypo } from '@expo/vector-icons'; // For the plus icon
import { LinearGradient } from 'expo-linear-gradient'; // For the fading effect at the bottom

import { useAuth } from '../../context/AuthContext'; // Custom hook to get user and token from AuthContext
import { groupApi } from '../../api/client'; // API client for group-related operations
import COLORS from '../../constants/colors'; // Color constants for consistent styling
import { Group } from '../../types'; // Import the Group type for type safety

export default function Home() {
  const router = useRouter(); // Router hook for navigation
  const { user, token, logout } = useAuth(); // Get authenticated user, token, and logout function from AuthContext

  const [groups, setGroups] = useState<Group[]>([]); // State to store the fetched groups
  const [loading, setLoading] = useState<boolean>(true); // State to manage loading indicator
  const [error, setError] = useState<string | null>(null); // State to store any error messages

  /**
   * Fetches groups from the backend for the current user.
   * This function is memoized using useCallback to prevent unnecessary re-renders.
   */
  const fetchGroups = useCallback(async () => {
    // Ensure user ID and token are available before making API call
    if (!user?._id || !token) {
      setLoading(false); // Stop loading if user/token is missing (e.g., not logged in)
      return;
    }

    setLoading(true); // Start loading
    setError(null); // Clear previous errors
    try {
      // Call the group API to get groups for the current user
      const fetchedGroups = await groupApi.getGroups(user._id, token);
      setGroups(fetchedGroups); // Update groups state with fetched data
    } catch (err: any) { // Catch any errors during the API call
      console.error('Error fetching groups:', err);
      setError(err.message || 'Failed to load groups.'); // Set error message
      Alert.alert('Error', err.message || 'Failed to load groups. Please try again.'); // Show an alert to the user
    } finally {
      setLoading(false); // Stop loading regardless of success or failure
    }
  }, [user?._id, token]); // Dependencies: re-run if user ID or token changes

  /**
   * useFocusEffect hook to re-fetch groups whenever the screen comes into focus.
   * This ensures the group list is always up-to-date, especially after creating a new group.
   */
  useFocusEffect(
    useCallback(() => {
      fetchGroups(); // Call the fetchGroups function
    }, [fetchGroups]) // Dependency: re-run if fetchGroups function changes (due to its own dependencies)
  );

  /**
   * Handles user logout.
   * Calls the logout function from AuthContext, which clears user data and redirects.
   */
  const handleLogout = () => {
    logout();
  };

  // --- Render Logic based on Loading/Error States ---

  // Show loading indicator while data is being fetched
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.buttons} />
        <Text style={styles.loadingText}>Loading groups...</Text>
      </View>
    );
  }

  // Show error message and a retry button if an error occurred
  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchGroups}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Main Content Render ---
  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.headerContainer}>
        <Text style={styles.headerText}>
          mySplit{' '}
          <Text style={styles.subText}>by RB</Text>
        </Text>
        {/* Logout Button */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        {/* Welcome Message with User's Name */}
        <Text style={styles.username}>
          Welcome, {user?.name || 'Guest'}!
        </Text>
      </View>

      {/* Conditional Rendering for Groups List or No Groups Message */}
      {groups.length === 0 ? (
        // Display message and button if no groups are found
        <View style={styles.noGroupsContainer}>
          <Text style={styles.noGroupsText}>No groups found yet. Create a new one!</Text>
          <TouchableOpacity style={styles.createGroupButton} onPress={() => router.push('/group/new')}>
            <Text style={styles.createGroupButtonText}>Create New Group</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // Display FlatList of groups if groups exist
        <FlatList
          data={groups}
          keyExtractor={(item) => item._id} // Use MongoDB _id as the unique key
          contentContainerStyle={styles.list} // Apply styles to the content container
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/group/${item._id}/expenses`)} // Navigate to group expenses screen
            >
              <Text style={styles.cardText}>{item.title}</Text>
              {/* Display participants if available */}
              {item.participants && item.participants.length > 0 && (
                <Text style={styles.participantsText}>
                  Participants: {item.participants.map(p => p.name).join(', ')}
                </Text>
              )}
            </TouchableOpacity>
          )}
        />
      )}

      {/* Gradient Overlay for FAB */}
      <LinearGradient
        colors={['rgba(0, 0, 0, 0)', COLORS.background, COLORS.background]}
        locations={[0, 0.4, 0.6]} // Defines the fade-in effect
        style={styles.gradient}
      />
      {/* Floating Action Button (FAB) to create a new group */}
      <TouchableOpacity style={styles.fab} onPress={() => router.navigate('/group/new')}>
        <Entypo name="plus" size={50} color={COLORS.text} />
      </TouchableOpacity>
    </View>
  );
}

// StyleSheet for the Home component
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.text,
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.buttons,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerContainer: {
    marginBottom: 20,
  },
  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    alignSelf: 'flex-start',
  },
  username: {
    color: COLORS.text,
    fontSize: 20,
    marginTop: 5,
  },
  subText: {
    fontSize: 12,
    fontWeight: '400',
    color: COLORS.text,
  },
  logoutButton: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.boxes,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    marginTop: -30, // Adjust to align with headerText
  },
  logoutText: {
    color: 'red',
    fontSize: 14,
    fontWeight: 'bold',
  },
  list: {
    flexGrow: 1,
    paddingBottom: 120, // Leaves space for the floating button
  },
  card: {
    backgroundColor: COLORS.boxes,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  participantsText: {
    color: COLORS.text,
    fontSize: 14,
    marginTop: 5,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    width: Dimensions.get('window').width,
    height: 120,
    zIndex: 0,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.buttons,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  noGroupsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100, // Account for FAB
  },
  noGroupsText: {
    color: COLORS.text,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  createGroupButton: {
    backgroundColor: COLORS.buttons,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  createGroupButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
