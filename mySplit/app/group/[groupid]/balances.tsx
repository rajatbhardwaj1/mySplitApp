// frontend/app/group/[groupid]/balances.tsx
// This component displays the net balances for each member within a group.
// It fetches balance data from the backend.

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import COLORS from '../../../constants/colors'; // Adjust path as needed
import { FontAwesome5, Feather } from '@expo/vector-icons'; // Icons
import { expenseApi } from '../../../api/client'; // Import expense API
import { useAuth } from '../../../context/AuthContext'; // Import useAuth hook
import { Balance } from '../../../types'; // Import Balance type

export default function BalancesScreen() {
  const router = useRouter();
  // Ensure groupid is always treated as a string, even if useLocalSearchParams returns undefined initially.
  const { groupid } = useLocalSearchParams<{ groupid: string }>(); 
  const { user, token } = useAuth(); // Get current user and token

  const [balances, setBalances] = useState<Balance[]>([]); // State for balances
  const [loading, setLoading] = useState<boolean>(true); // Loading state
  const [error, setError] = useState<string | null>(null); // Error state

  // Calculate overall owed/owed to you
  // Use optional chaining and nullish coalescing for robustness when accessing user._id
  const myBalance = balances.find(b => b.userId === user?._id);
  const youOwe = myBalance && myBalance.amount < 0 ? Math.abs(myBalance.amount) : 0;
  const youAreOwed = myBalance && myBalance.amount > 0 ? myBalance.amount : 0;

  // Fetch group balances when component mounts or dependencies change
  useEffect(() => { // The useEffect callback itself cannot be async
    const fetchBalances = async () => { // This inner function IS async
      // Ensure groupid and token are available before making API call
      if (!groupid || !token) {
        setLoading(false);
        setError('Missing group ID or authentication token.');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Call the API to get group balances
        const fetchedBalances = await expenseApi.getGroupBalances(groupid, token);
        setBalances(fetchedBalances);
      } catch (err: any) {
        console.error('Error fetching balances:', err);
        setError(err.message || 'Failed to load balances.');
        Alert.alert('Error', err.message || 'Failed to load balances.');
      } finally {
        setLoading(false);
      }
    };

    fetchBalances(); // Call the async function
  }, [groupid, token]); // Re-run effect if these dependencies change

  // Display loading indicator
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.buttons} />
        <Text style={styles.loadingText}>Loading balances...</Text>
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

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: 'Balances', // Changed header title
          headerBackVisible: true,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
        }}
      />

      <View style={styles.container}>
        {/* Ensure groupid is always a string when rendered, provide fallback if undefined */}
        <Text style={styles.groupName}>{groupid ? String(groupid) : 'Loading Group...'}</Text>

        {/* Summary Card: You owe / You are owed */}
        <TouchableOpacity onPress={() => router.push(`/group/${groupid}/amount`)}>
          <View style={styles.summaryCard}>
            <View style={styles.iconWrapper}>
              <FontAwesome5 name="money-bill-wave" size={40} color={COLORS.buttons} />
            </View>
            <View style={styles.summaryTextContainer}>
              {youOwe > 0 ? (
                <Text style={styles.oweText}>You owe <Text style={{ color: COLORS.text_red, fontWeight: 'bold' }}>₹{youOwe.toFixed(2)}</Text></Text>
              ) : youAreOwed > 0 ? (
                <Text style={styles.oweText}>You are owed <Text style={{ color: COLORS.text_green, fontWeight: 'bold' }}>₹{youAreOwed.toFixed(2)}</Text></Text>
              ) : (
                <Text style={styles.oweText}>You are settled up!</Text>
              )}
              {/* You can add 'to whom' or 'from whom' here if you fetch settlement data */}
              {/* <Text style={styles.toWhomText}>to Max</Text> */}
            </View>
            <Feather name="chevron-right" size={40} color={COLORS.text} />
          </View>
        </TouchableOpacity>

        <Text style={styles.balancesLabel}>Individual Balances</Text>

        {balances.length === 0 ? (
          <View style={styles.noBalancesContainer}>
            <Text style={styles.noBalancesText}>No balances to display yet.</Text>
            <Text style={styles.noBalancesSubText}>Add some expenses to see balances!</Text>
          </View>
        ) : (
          <FlatList
            data={balances}
            keyExtractor={(item) => item.userId} // Use userId as key
            contentContainerStyle={styles.balanceList}
            renderItem={({ item }) => (
              <View style={styles.balanceCard}>
                <Text style={styles.nameText}>{item.name}</Text>
                <Text
                  style={[
                    styles.amountValue,
                    { color: item.amount < 0 ? COLORS.text_red : COLORS.text_green },
                  ]}
                >
                  {item.amount < 0 ? `-₹${(-item.amount).toFixed(2)}` : `+₹${item.amount.toFixed(2)}`}
                </Text>
              </View>
            )}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 10,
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
  groupName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    alignSelf: 'center',
    marginBottom: 20,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.boxes,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.boxes, // Use COLORS.boxes for consistency
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  summaryTextContainer: {
    flex: 1,
  },
  oweText: {
    fontSize: 20,
    color: COLORS.textSecondary,
  },
  amountText: { // This style is not used in the updated code for summary card
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  toWhomText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  balancesLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
  },
  balanceList: {
    paddingBottom: 20,
  },
  balanceCard: {
    backgroundColor: COLORS.boxes,
    padding: 14,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  nameText: {
    fontSize: 16,
    color: COLORS.text,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  noBalancesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 50,
  },
  noBalancesText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  noBalancesSubText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
});
