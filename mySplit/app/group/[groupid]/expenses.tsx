// frontend/app/group/[groupid]/expenses.tsx
// This component displays a list of expenses for a specific group,
// with search functionality and navigation to add/view expenses and balances.

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Keyboard, TouchableWithoutFeedback, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Feather, Entypo } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import COLORS from '../../../constants/colors'; // Adjust path as needed
import { expenseApi } from '../../../api/client'; // Import expense API
import { useAuth } from '../../../context/AuthContext'; // Import useAuth hook
import { Expense, User } from '../../../types'; // Import types

export default function ExpensesScreen() {
  const router = useRouter();
  // Ensure groupid is always treated as a string, even if useLocalSearchParams returns undefined initially.
  const { groupid } = useLocalSearchParams<{ groupid: string }>(); 
  const { user, token } = useAuth(); // Get current user and token

  const [expenses, setExpenses] = useState<Expense[]>([]); // State to store expenses
  const [loading, setLoading] = useState<boolean>(true); // Loading state
  const [error, setError] = useState<string | null>(null); // Error state
  const [searchVisible, setSearchVisible] = useState<boolean>(false); // State for search bar visibility
  const [searchTerm, setSearchTerm] = useState<string>(''); // State for search input

  /**
   * Fetches expenses for the current group from the backend.
   * This function is memoized using useCallback.
   */
  const fetchExpenses = useCallback(async () => {
    // Ensure groupid and token are available before making API call
    if (!groupid || !token) {
      setLoading(false);
      setError('Missing group ID or authentication token.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Call the API to get expenses for the group
      const fetchedExpenses = await expenseApi.getExpensesByGroup(groupid, token);
      setExpenses(fetchedExpenses);
    } catch (err: any) {
      console.error('Error fetching expenses:', err);
      setError(err.message || 'Failed to load expenses.');
      Alert.alert('Error', err.message || 'Failed to load expenses.');
    } finally {
      setLoading(false);
    }
  }, [groupid, token]); // Dependencies for useCallback

  /**
   * useFocusEffect hook to re-fetch expenses whenever the screen comes into focus.
   * Ensures the list is up-to-date after adding/editing expenses.
   */
  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [fetchExpenses]) // Dependency: re-run if fetchExpenses function changes
  );

  // Filter expenses based on search term
  const filteredExpenses = useMemo(() => {
    if (!searchTerm) {
      return expenses;
    }
    return expenses.filter((e) =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      // Ensure paidBy is a User object before accessing its name, and handle potential undefined
      (typeof e.paidBy !== 'string' && e.paidBy?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [expenses, searchTerm]);

  // Group expenses by date for display
  const grouped: Record<string, Expense[]> = useMemo(() => {
    return filteredExpenses.reduce((acc, expense) => {
      // Format date to YYYY-MM-DD for consistent grouping
      const dateKey = new Date(expense.date).toISOString().split('T')[0];
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(expense);
      return acc;
    }, {} as Record<string, Expense[]>);
  }, [filteredExpenses]);

  // Sort dates in descending order
  const groupedDates = useMemo(() => {
    return Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  }, [grouped]);

  // Calculate summary totals
  const myExpensesTotal = useMemo(() => {
    if (!user) return 0;
    return expenses
      .filter(e => typeof e.paidBy !== 'string' && e.paidBy?._id === user._id) // Added optional chaining
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, user]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  // Display loading indicator
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.buttons} />
        <Text style={styles.loadingText}>Loading expenses...</Text>
      </View>
    );
  }

  // Display error message
  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchExpenses}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: 'Expenses',
          headerBackVisible: true,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
          headerRight: () => (
            <TouchableOpacity onPress={() => setSearchVisible((prev) => !prev)} style={{ marginRight: 12 }}>
              <Feather name="search" size={22} color={COLORS.text} />
            </TouchableOpacity>
          ),
          contentStyle: { backgroundColor: COLORS.background },
        }}
      />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          {searchVisible && (
            <View style={styles.searchBoxContainer}>
              <TextInput
                placeholder="Search expenses..."
                placeholderTextColor="#999"
                style={styles.searchBox}
                value={searchTerm}
                onChangeText={setSearchTerm}
                autoFocus
              />
              {searchTerm.length > 0 && (
                <TouchableOpacity onPress={() => setSearchTerm('')} style={styles.clearIcon}>
                  <Entypo name="cross" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Ensure groupid is always a string or fallback for rendering */}
          <Text style={styles.groupName}>{groupid ? String(groupid) : 'Loading Group...'}</Text>

          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>My Expenses</Text>
              <Text style={styles.summaryValue}>₹{myExpensesTotal.toFixed(2)}</Text>
            </View>
            <View>
              <Text style={styles.summaryLabel}>Total Expenses</Text>
              <Text style={styles.summaryValue}>₹{totalExpenses.toFixed(2)}</Text>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            {filteredExpenses.length === 0 && searchTerm ? (
              <View style={styles.noResultsContainer}>
                <Text style={styles.noResultsText}>No expenses found for "{searchTerm}"</Text>
              </View>
            ) : filteredExpenses.length === 0 && !searchTerm ? (
              <View style={styles.noResultsContainer}>
                <Text style={styles.noResultsText}>No expenses added yet.</Text>
                <Text style={styles.noResultsSubText}>Tap '+' to add your first expense!</Text>
              </View>
            ) : (
              <FlatList
                data={groupedDates}
                keyExtractor={(date) => date}
                renderItem={({ item: date }) => (
                  <View style={styles.dateGroup}>
                    <Text style={styles.dateText}>{date}</Text>
                    {grouped[date].map((expense) => (
                      <TouchableOpacity
                        key={expense._id} // Use MongoDB _id for key
                        style={styles.card}
                        onPress={() => router.push(`/group/${groupid}/${expense._id}/expense`)} // Navigate to expense details
                      >
                        <View style={styles.cardLeft}>
                          <Text style={styles.cardTitle}>{expense.title}</Text>
                          {/* Corrected: Use template literal for cleaner string interpolation
                              and add optional chaining for robustness */}
                          <Text style={styles.cardSubtitle}>
                            Paid by{' '}
                            {/* Ensure expense.paidBy is a User object before accessing .name and handle potential undefined */}
                            {typeof expense.paidBy !== 'string' ? expense.paidBy?.name : 'Unknown'}
                          </Text>
                        </View>
                        <Text style={styles.amount}>₹{expense.amount.toFixed(2)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                contentContainerStyle={{ paddingBottom: 140 }}
              />
            )}
          </View>

          {/* Bottom Gradient */}
          <LinearGradient
            colors={['rgba(0, 0, 0, 0)', COLORS.background, COLORS.background]}
            locations={[0, 0.4, 0.6]}
            style={styles.gradient}
          />

          {/* Floating Bottom Buttons */}
          <View style={styles.bottomButtons}>
            <TouchableOpacity onPress={() => router.push(`/group/${groupid}/balances`)}>
              <View style={styles.iconButton}>
                <Feather name="bar-chart" size={28} color={COLORS.buttons} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push(`/group/${groupid}/add-expense`)}>
              <View style={styles.iconButton}>
                <Feather name="plus" size={28} color={COLORS.buttons} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 10,
    marginTop:50,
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
  retryButton: {
    backgroundColor: COLORS.buttons,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 15,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  searchBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.boxes,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    color: COLORS.text,
    paddingVertical: 10,
  },
  clearIcon: {
    padding: 4,
  },
  groupName: {
    fontSize: 20,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: 10,
    alignSelf: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  dateGroup: {
    marginBottom: 20,
  },
  dateText: {
    color: COLORS.textSecondary,
    marginBottom: 8,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.boxes,
    borderRadius: 10,
    padding: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardLeft: {
    flexDirection: 'column',
  },
  cardTitle: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  amount: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 16,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    width: Dimensions.get('window').width,
    height: 120,
    zIndex: 0,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    alignSelf: 'center',
    zIndex: 1,
  },
  iconButton: {
    backgroundColor: COLORS.boxes,
    padding: 14,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 50,
  },
  noResultsText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  noResultsSubText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
});
