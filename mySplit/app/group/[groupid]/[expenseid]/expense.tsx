// frontend/app/group/[groupid]/[expenseid]/expense.tsx
// Displays detailed information about a specific expense within a group.
// Fetches expense details from the backend.

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import COLORS from '../../../../constants/colors'; // Adjust path as needed
import { expenseApi } from '../../../../api/client'; // Import expense API
import { useAuth } from '../../../../context/AuthContext'; // Import useAuth hook
import { Expense, User, InvolvedUser } from '../../../../types'; // Import types

export default function ExpenseDetailsScreen() {
  // Get groupid and expenseid from the URL parameters
  const { groupid, expenseid } = useLocalSearchParams<{ groupid: string; expenseid: string }>();
  
  const { token } = useAuth(); // Get authentication token
  const [expense, setExpense] = useState<Expense | null>(null); // State to store expense details
  const [loading, setLoading] = useState<boolean>(true); // Loading state
  const [error, setError] = useState<string | null>(null); // Error state

  // Fetch expense details when component mounts or dependencies change
  useEffect(() => {
    const fetchExpenseDetails = async () => {
      if (!groupid || !expenseid || !token) {
        setLoading(false);
        setError('Missing group or expense ID, or authentication token.');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Call the API to get expense details
        const fetchedExpense = await expenseApi.getExpenseDetails(groupid, expenseid, token);
        setExpense(fetchedExpense);
      } catch (err: any) {
        console.error('Error fetching expense details:', err);
        setError(err.message || 'Failed to load expense details.');
        Alert.alert('Error', err.message || 'Failed to load expense details.');
      } finally {
        setLoading(false);
      }
    };

    fetchExpenseDetails();
  }, [groupid, expenseid, token]); // Re-run effect if these dependencies change

  // Display loading indicator
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.buttons} />
        <Text style={styles.loadingText}>Loading expense...</Text>
      </View>
    );
  }

  // Display error message
  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  // If no expense data is found after loading
  if (!expense) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Expense not found.</Text>
      </View>
    );
  }

  // Helper to format date
  const formatDate = (isoString: string) => {
    const dateObj = new Date(isoString);
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });
  };

  // Filter and map involved users for "Paid By" section
  const paidByUsers = expense.involvedUsers?.filter(
    (person): person is InvolvedUser & { userId: User } => 
      typeof person.userId !== 'string' && person.userId._id === (expense.paidBy as User)._id
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Expense Details',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
        }}
      />
      <View style={styles.container}>
        {/* Centered Title and Date */}
        <Text style={styles.expenseTitle}>{expense.title}</Text>
        <Text style={styles.expenseDate}>{formatDate(expense.date)}</Text>
        {expense.description && <Text style={styles.descriptionText}>{expense.description}</Text>}

        {/* Paid By Section */}
        <Text style={styles.sectionTitle}>Paid By</Text>
        <View style={styles.card}>
          <Text style={styles.cardName}>{(expense.paidBy as User).name}</Text>
          <Text style={styles.cardAmount}>₹{expense.amount.toFixed(2)}</Text>
        </View>

        {/* Participants Section (only for expense type) */}
        {expense.type === 'expense' && expense.involvedUsers && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Participants</Text>
            {expense.involvedUsers.map((person) => (
              <View key={(person.userId as User)._id} style={styles.card}>
                <Text style={styles.cardName}>{(person.userId as User).name}</Text>
                <Text style={styles.cardAmount}>₹{person.share.toFixed(2)}</Text>
              </View>
            ))}
          </>
        )}

        {/* Transfer Details (only for transfer type) */}
        {expense.type === 'transfer' && expense.transferredTo && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Transfer Details</Text>
            <View style={styles.card}>
              <Text style={styles.cardName}>Transfer from {(expense.paidBy as User).name}</Text>
              <Text style={styles.cardAmount}>₹{expense.amount.toFixed(2)}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardName}>Transfer to {(expense.transferredTo as User).name}</Text>
              <Text style={styles.cardAmount}>₹{expense.amount.toFixed(2)}</Text>
            </View>
          </>
        )}

        {/* Income Details (only for income type) */}
        {expense.type === 'income' && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Income Details</Text>
            <View style={styles.card}>
              <Text style={styles.cardName}>Income to {(expense.paidBy as User).name}</Text>
              <Text style={styles.cardAmount}>₹{expense.amount.toFixed(2)}</Text>
            </View>
          </>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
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
    marginTop: 20,
  },
  expenseTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  expenseDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.boxes,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  cardAmount: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
});