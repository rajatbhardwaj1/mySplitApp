// frontend/app/group/[groupid]/amount.tsx
// This component displays settlement suggestions for a group,
// showing who owes whom and how much.

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import COLORS from '../../../constants/colors'; // Adjust path as needed
import { expenseApi } from '../../../api/client'; // Import expense API
import { useAuth } from '../../../context/AuthContext'; // Import useAuth hook
import { Settlement } from '../../../types'; // Import Settlement type

export default function AmountScreen() {
  const router = useRouter();
  const { groupid } = useLocalSearchParams<{ groupid: string }>(); // Get groupid
  const { user, token } = useAuth(); // Get current user and token

  const [settlements, setSettlements] = useState<Settlement[]>([]); // State for settlement suggestions
  const [loading, setLoading] = useState<boolean>(true); // Loading state
  const [error, setError] = useState<string | null>(null); // Error state
  const [markingPaid, setMarkingPaid] = useState<boolean>(false); // State for marking paid loading

  /**
   * Fetches settlement suggestions for the group from the backend.
   * This function is memoized using useCallback.
   */
  const fetchSettlements = useCallback(async () => {
    if (!groupid || !token) {
      setLoading(false);
      setError('Missing group ID or authentication token.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Call the API to get settlement suggestions
      const fetchedSettlements = await expenseApi.getSettlementSuggestions(groupid, token);
      setSettlements(fetchedSettlements);
    } catch (err: any) {
      console.error('Error fetching settlements:', err);
      setError(err.message || 'Failed to load settlement suggestions.');
      Alert.alert('Error', err.message || 'Failed to load settlement suggestions.');
    } finally {
      setLoading(false);
    }
  }, [groupid, token]); // Re-run effect if these dependencies change

  // Use useEffect to call fetchSettlements on component mount and when dependencies change
  useEffect(() => {
    fetchSettlements();
  }, [fetchSettlements]); // Dependency on fetchSettlements (which is useCallback'd)

  /**
   * Handles marking a specific settlement as paid.
   * This creates a new 'transfer' expense on the backend.
   * @param {Settlement} settlement The settlement object to mark as paid.
   */
  const handleMarkAsPaid = async (settlement: Settlement) => {
    if (!groupid || !token) {
      Alert.alert('Error', 'Missing group ID or authentication token.');
      return;
    }

    setMarkingPaid(true); // Start loading for marking paid
    try {
      const settlementData = {
        owesUserId: settlement.owesUserId,
        isOwedUserId: settlement.isOwedUserId,
        amount: settlement.amount,
      };
      await expenseApi.markSettlementPaid(groupid, settlementData, token);
      Alert.alert('Success', 'Settlement marked as paid!');
      fetchSettlements(); // Re-fetch settlements to update the list
    } catch (err: any) {
      console.error('Error marking settlement as paid:', err);
      Alert.alert('Error', err.message || 'Failed to mark settlement as paid.');
    } finally {
      setMarkingPaid(false); // Stop loading
    }
  };

  // Display loading indicator
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.buttons} />
        <Text style={styles.loadingText}>Calculating settlements...</Text>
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
          headerTitle: 'Settlements', // Changed header title for clarity
          headerBackVisible: true,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
        }}
      />
      <View style={styles.container}>
        <View style={styles.amountOwed}>
          <Text style={styles.title}>Settlement Suggestions</Text>
        </View>

        {settlements.length === 0 ? (
          <View style={styles.noSettlementsContainer}>
            <Text style={styles.noSettlementsText}>No settlements needed!</Text>
            <Text style={styles.noSettlementsSubText}>Everyone is settled up.</Text>
          </View>
        ) : (
          <FlatList
            data={settlements}
            keyExtractor={(item, index) => `${item.owesUserId}-${item.isOwedUserId}-${index}`} // Unique key
            contentContainerStyle={{ paddingVertical: 12 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardTextRow}>
                  <Text style={styles.cardText}>{item.owesUserName}</Text>
                  <Text style={styles.owesLabel}>owes</Text>
                  <Text style={styles.cardText}>{item.isOwedUserName}</Text>
                </View>
                <Text style={styles.amountText}>₹{item.amount.toFixed(2)}</Text>
                <TouchableOpacity
                  style={[styles.markPaidButton, markingPaid && styles.markPaidButtonDisabled]}
                  onPress={() => handleMarkAsPaid(item)}
                  disabled={markingPaid} // Disable button while a payment is being processed
                >
                  <Text style={styles.markPaidText}>
                    {markingPaid ? 'Processing...' : 'Mark as Paid'}
                  </Text>
                </TouchableOpacity>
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
  title: {
    color: COLORS.text,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '500',
  },
  amountOwed: {
    alignItems: 'center',
    marginBottom: 20,
  },
  amount: { // This style is for the "You are owed" summary, not individual settlements
    backgroundColor: '#3ED598',
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  card: {
    backgroundColor: COLORS.boxes,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTextRow: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the names
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  cardText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold', // Make names bold
  },
  owesLabel: {
    color: '#aaa',
    fontSize: 14,
    marginHorizontal: 4,
    alignSelf: 'center',
  },
  amountText: {
    color: '#fff',
    fontSize: 18, // Slightly larger for emphasis
    textAlign: 'center',
    fontWeight: '600',
  },
  markPaidButton: {
    marginTop: 10,
    backgroundColor: COLORS.buttons, // Use COLORS.buttons
    paddingVertical: 10,
    borderRadius: 8,
  },
  markPaidButtonDisabled: {
    opacity: 0.6, // Dim the button when disabled
  },
  markPaidText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  noSettlementsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 50,
  },
  noSettlementsText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  noSettlementsSubText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
});
