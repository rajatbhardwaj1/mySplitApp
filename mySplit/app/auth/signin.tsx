// frontend/app/(auth)/signin.tsx
import React, { useState, useContext } from 'react';
import { View, TextInput, Button, Text, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { authApi } from '../../api/client';
import COLORS from '../../constants/colors';

export default function Signin() {
  const { login } = useContext(AuthContext); // Use the login function from context
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Input Error', 'Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.signIn(name); // Use the centralized API call
      login({ _id: data._id, name: data.name }, data.token); // Store user ID and name, along with the token
    } catch (err: any) {
      console.error('Sign-in error:', err);
      Alert.alert('Sign-in Failed', err.message || 'Could not connect to server or sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        style={styles.input}
        placeholder="Enter your username"
        placeholderTextColor="#999"
        autoCapitalize="none"
      />
      <Button
        title={loading ? "Signing In..." : "Continue"}
        onPress={handleSubmit}
        disabled={loading}
        color={COLORS.buttons}
      />
      {loading && <ActivityIndicator size="small" color={COLORS.buttons} style={styles.spinner} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: COLORS.background,
  },
  label: {
    color: COLORS.text,
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.boxes,
    color: COLORS.text,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
  },
  spinner: {
    marginTop: 20,
  }
});