// frontend/app/group/new.tsx
// This component allows users to create a new group by providing a title and participants.
// It interacts with the backend API to save the new group.

import React, { useState, useContext } from 'react';
import { Text, View, StyleSheet, TextInput, Alert, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import COLORS from '../../constants/colors'; // Adjust path as needed
import { groupApi } from '../../api/client'; // Import the group API client
import { useAuth } from '../../context/AuthContext'; // Import the useAuth hook to get user and token

export default function NewGroupScreen() {
  const router = useRouter(); // Router hook for navigation
  const { user, token } = useAuth(); // Get current authenticated user and token from AuthContext

  const [title, setTitle] = useState<string>(''); // State for the group title
  // State for participants, initialized with one empty string for the first input field
  const [participants, setParticipants] = useState<string[]>(['']);
  const [loading, setLoading] = useState<boolean>(false); // State to manage loading indicator during API call

  console.log('NewGroupScreen rendered');

  /**
   * Handles adding a new empty participant input field.
   */
  const handleAddParticipant = () => {
    setParticipants([...participants, '']);
  };

  /**
   * Handles removing a participant input field at a specific index.
   * @param {number} index The index of the participant to remove.
   */
  const handleRemoveParticipant = (index: number) => {
    // Filter out the participant at the given index
    const updated = participants.filter((_, i) => i !== index);
    setParticipants(updated);
  };

  /**
   * Handles changes to a participant's name in a specific input field.
   * @param {string} text The new text value for the participant's name.
   * @param {number} index The index of the participant to update.
   */
  const handleParticipantChange = (text: string, index: number) => {
    const updated = [...participants];
    updated[index] = text; // Update the name at the specific index
    setParticipants(updated);
  };

  /**
   * Handles the form submission to create a new group.
   * This function sends the group data to the backend API.
   */
  const handleCreateGroup = async () => {
    // Basic validation: ensure title is not empty
    if (!title.trim()) {
      Alert.alert('Input Error', 'Please enter a group title.');
      return;
    }

    // Filter out any empty participant names from the input fields
    const validParticipants = participants.filter(name => name.trim() !== '');

    // Ensure there's at least one valid participant (or the current user will be added)
    if (validParticipants.length === 0 && !user?.name) {
      Alert.alert('Input Error', 'Please add at least one participant or ensure you are logged in.');
      return;
    }

    let finalParticipants = [...validParticipants];

    // Automatically include the current logged-in user as a participant if they are not already listed
    if (user?.name && !finalParticipants.includes(user.name)) {
      finalParticipants.unshift(user.name); // Add current user's name to the beginning of the list
    }

    // Ensure a token exists for authentication
    if (!token) {
      Alert.alert('Authentication Error', 'You are not authenticated. Please sign in again.');
      return;
    }

    setLoading(true); // Start loading indicator
    try {
      // Call the backend API to create the group
      const newGroup = await groupApi.createGroup(title, finalParticipants, token);
      Alert.alert('Success', `Group "${newGroup.title}" created!`);
      // Navigate back to the home screen after successful creation
      router.replace('/(tabs)/home'); 
    } catch (error: any) {
      console.error('Error creating group:', error);
      Alert.alert('Error', error.message || 'Failed to create group.');
    } finally {
      setLoading(false); // Stop loading indicator
    }
  };

  return (
    <>
      {/* Configure the header for this screen.
          The 'headerShown: true' is set in frontend/app/group/_layout.tsx for this screen.
          We only need to define the headerRight content here.
      */}
      <Stack.Screen
        options={{
          // headerTitle, headerBackVisible, headerStyle, headerTintColor are now managed by group/_layout.tsx
          // Ensure headerRight is defined here as it's specific to this screen's functionality.
          headerRight: () => (
            <TouchableOpacity onPress={handleCreateGroup} disabled={loading} style={{marginTop:20}}>
              <Text style={{ color: COLORS.buttons, marginRight: 10, fontSize: 16 }}>
                {loading ? 'Creating...' : 'Create'} {/* Show loading text when submitting */}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      {/* Use ScrollView to make the content scrollable if it exceeds screen height */}
      <ScrollView contentContainerStyle={styles.container}>
        {/* Group Title Input */}
        <View style={styles.title_wrapper}>
          <Text style={styles.title}>Title</Text>
          <TextInput
            placeholder='e.g. Trip'
            placeholderTextColor="#999"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Participants Section */}
        <View style={styles.participants_wrapper}>
          <Text style={styles.participants_text}>Participants</Text>
          {/* Map through participants state to render input fields */}
          {participants.map((name, index) => (
            <View key={index} style={styles.participantRow}>
              <View style={styles.participantWrapper}>
                <TextInput
                  placeholder="Enter name"
                  placeholderTextColor="#999"
                  style={styles.participantInput}
                  value={name}
                  onChangeText={(text) => handleParticipantChange(text, index)}
                />
                {/* Display a '✕' button to remove participant, but not for the very first one */}
                {participants.length > 1 && ( // Only allow removing if more than one participant field exists
                  <Text
                    style={styles.crossInside}
                    onPress={() => handleRemoveParticipant(index)}
                  >
                    ✕
                  </Text>
                )}
              </View>
            </View>
          ))}
          {/* Button to add more participant input fields */}
          <TouchableOpacity onPress={handleAddParticipant}>
            <Text style={styles.addButton}>+ Add Participant</Text>
          </TouchableOpacity>
        </View>

        {/* Display loading indicator at the bottom when submitting */}
        {loading && <ActivityIndicator size="large" color={COLORS.buttons} style={{ marginTop: 20 }} />}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop:50,
    flexGrow: 1, // Use flexGrow to allow scrolling
    backgroundColor: COLORS.background,
    padding: 16,
    paddingTop: 20, // Added padding to push content down from the header
  },
  title_wrapper: {
    marginBottom: 25, // Space below the title section
  },
  title: {
    color: COLORS.text,
    fontSize: 15,
    marginLeft: 5,
    marginBottom: 3,
  },
  input: {
    backgroundColor: COLORS.boxes,
    padding: 10,
    borderRadius: 10,
    color: COLORS.text,
    fontSize: 15,
    height: 44,
    justifyContent: 'center',
  },
  participants_wrapper: {
    // No specific margin top here, as title_wrapper has marginBottom
  },
  participants_text: {
    color: COLORS.text,
    fontSize: 15,
    marginBottom: 10, // Space below participants label
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10, // Space between participant input rows
  },
  participantWrapper: {
    position: 'relative',
    flex: 1, // Take full available width
  },
  participantInput: {
    backgroundColor: COLORS.boxes,
    padding: 10,
    borderRadius: 10,
    color: COLORS.text,
    fontSize: 15,
    height: 44,
    paddingRight: 30, // Make space for the cross icon
  },
  crossInside: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -9 }], // Adjust to vertically center the '✕'
    fontSize: 18,
    color: COLORS.text,
  },
  addButton: {
    marginTop: 5,
    color: COLORS.buttons,
    fontWeight: '600',
    fontSize: 15,
  },
});
