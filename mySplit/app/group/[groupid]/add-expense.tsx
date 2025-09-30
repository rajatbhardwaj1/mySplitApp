// frontend/app/group/[groupid]/add-expense.tsx
// This component allows users to add new expenses, incomes, or transfers to a group.
// It supports different split methods (equal, by parts, by amounts).

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
  } from 'react-native';
  import React, { useState, useEffect, useMemo } from 'react';
  import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
  import COLORS from '../../../constants/colors'; // Adjust path as needed
  import { Picker } from '@react-native-picker/picker';
  import DateTimePicker from '@react-native-community/datetimepicker';
  import { expenseApi, groupApi } from '../../../api/client'; // Import APIs
  import { useAuth } from '../../../context/AuthContext'; // Import useAuth hook
  import { ExpenseType, SplitMethod, User } from '../../../types'; // Import types
  
  export default function AddExpenseScreen() {
    const router = useRouter();
    const { groupid } = useLocalSearchParams<{ groupid: string }>(); // Get groupid from URL
    const { user, token } = useAuth(); // Get current user and token
  
    const [selectedType, setSelectedType] = useState<ExpenseType>('expense');
    const [title, setTitle] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [amount, setAmount] = useState<string>(''); // Keep as string for TextInput
    const [paidBy, setPaidBy] = useState<string>(''); // User ID of who paid
    const [date, setDate] = useState<Date>(new Date());
    const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
    const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
    const [transferredTo, setTransferredTo] = useState<string>(''); // User ID of who received transfer
  
    const [groupMembers, setGroupMembers] = useState<User[]>([]); // State for actual group members
    const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
    const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);
  
    // State for 'parts' split method
    const [parts, setParts] = useState<Record<string, number>>({}); // userId: parts
    // State for 'amounts' split method
    const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({}); // userId: amount string
  
    // Fetch group members on component mount
    useEffect(() => {
      const fetchGroupMembers = async () => {
        if (!groupid || !token) {
          setLoadingMembers(false);
          return;
        }
        try {
          const group = await groupApi.getGroups(user?._id || '', token); // Fetch all groups for user
          const currentGroup = group.find(g => g._id === groupid);
          if (currentGroup) {
            setGroupMembers(currentGroup.participants);
            // Set initial paidBy to current user if available, otherwise first member
            if (user && currentGroup.participants.some(p => p._id === user._id)) {
              setPaidBy(user._id);
            } else if (currentGroup.participants.length > 0) {
              setPaidBy(currentGroup.participants[0]._id);
            }
            // Set initial transferredTo to someone other than paidBy
            if (currentGroup.participants.length > 1) {
              setTransferredTo(currentGroup.participants.find(p => p._id !== paidBy)?._id || currentGroup.participants[0]._id);
            }
  
            // Initialize parts and customAmounts for all members
            const initialParts: Record<string, number> = {};
            const initialCustomAmounts: Record<string, string> = {};
            currentGroup.participants.forEach(member => {
              initialParts[member._id] = 1;
              initialCustomAmounts[member._id] = '0';
            });
            setParts(initialParts);
            setCustomAmounts(initialCustomAmounts);
  
          } else {
            Alert.alert('Error', 'Group not found.');
            router.back();
          }
        } catch (err: any) {
          console.error('Error fetching group members:', err);
          Alert.alert('Error', err.message || 'Failed to load group members.');
          router.back();
        } finally {
          setLoadingMembers(false);
        }
      };
      fetchGroupMembers();
    }, [groupid, token, user?._id]); // Add user._id to dependencies
  
    // Calculate total parts for 'parts' split method
    const totalParts = useMemo(() => {
      return Object.values(parts).reduce((sum, p) => sum + p, 0);
    }, [parts]);
  
    // Handle part increment/decrement
    const incrementPart = (userId: string) => {
      setParts((prev) => ({ ...prev, [userId]: prev[userId] + 1 }));
    };
  
    const decrementPart = (userId: string) => {
      setParts((prev) => ({ ...prev, [userId]: Math.max(0, prev[userId] - 1) }));
    };
  
    // Handle custom amount change
    const handleCustomAmountChange = (userId: string, text: string) => {
      setCustomAmounts((prev) => ({ ...prev, [userId]: text.replace(/[^0-9.]/g, '') }));
    };
  
    // Calculate amount per person for display
    const calculateAmountPerPerson = (userId: string): string => {
      const totalAmount = Number(amount || 0);
      if (splitMethod === 'equal') {
        return (totalAmount / groupMembers.length).toFixed(2);
      } else if (splitMethod === 'parts') {
        if (totalParts === 0) return '0.00';
        return ((totalAmount * (parts[userId] || 0)) / totalParts).toFixed(2);
      } else if (splitMethod === 'amounts') {
        return (Number(customAmounts[userId] || 0)).toFixed(2);
      }
      return '0.00';
    };
  
    // Handle date change from picker
    const onDateChange = (event: any, selectedDate?: Date) => {
      setShowDatePicker(Platform.OS === 'ios');
      if (selectedDate) {
        setDate(selectedDate);
      }
    };
  
    // Handle form submission
    const handleSubmit = async () => {
      if (!title.trim() || !amount.trim() || isNaN(Number(amount))) {
        Alert.alert('Input Error', 'Please enter a valid title and amount.');
        return;
      }
      if (!paidBy) {
        Alert.alert('Input Error', 'Please select who paid.');
        return;
      }
      if (selectedType === 'transfer' && !transferredTo) {
        Alert.alert('Input Error', 'Please select who received the transfer.');
        return;
      }
  
      setLoadingSubmit(true);
      try {
        const expenseData: any = { // Use 'any' for now, refine with a specific type later
          title: title.trim(),
          description: description.trim(),
          amount: parseFloat(amount),
          paidByUserName: groupMembers.find(m => m._id === paidBy)?.name, // Send name to backend
          date: date.toISOString(), // Send ISO string
          type: selectedType,
        };
  
        if (selectedType === 'expense') {
          expenseData.splitMethod = splitMethod;
          expenseData.involvedUserNames = groupMembers.map(m => m.name); // Send all names initially
  
          if (splitMethod === 'parts') {
            // Convert parts from userId to userName for backend
            const partsByUserName: Record<string, number> = {};
            for (const userId in parts) {
              const userName = groupMembers.find(m => m._id === userId)?.name;
              if (userName) {
                partsByUserName[userName] = parts[userId];
              }
            }
            expenseData.parts = partsByUserName;
          } else if (splitMethod === 'amounts') {
            // Convert customAmounts from userId to userName for backend
            const customAmountsByUserName: Record<string, number> = {};
            let totalCustom = 0;
            for (const userId in customAmounts) {
              const userName = groupMembers.find(m => m._id === userId)?.name;
              const val = parseFloat(customAmounts[userId] || '0');
              if (userName) {
                customAmountsByUserName[userName] = val;
                totalCustom += val;
              }
            }
            if (Math.abs(totalCustom - parseFloat(amount)) > 0.01) {
              Alert.alert('Validation Error', `Custom amounts sum (${totalCustom.toFixed(2)}) does not match total amount (${parseFloat(amount).toFixed(2)}).`);
              setLoadingSubmit(false);
              return;
            }
            expenseData.customAmounts = customAmountsByUserName;
          }
        } else if (selectedType === 'transfer') {
          expenseData.transferredToUserName = groupMembers.find(m => m._id === transferredTo)?.name;
        }
  
        if (!token) {
          Alert.alert('Authentication Error', 'Not authenticated. Please log in.');
          setLoadingSubmit(false);
          return;
        }
  
        await expenseApi.addExpense(groupid, expenseData, token);
        Alert.alert('Success', 'Transaction added successfully!');
        router.replace(`/group/${groupid}/expenses`); // Go back to expenses list
      } catch (err: any) {
        console.error('Error adding transaction:', err);
        Alert.alert('Error', err.message || 'Failed to add transaction.');
      } finally {
        setLoadingSubmit(false);
      }
    };
  
    if (loadingMembers) {
      return (
        <View style={[styles.container, styles.center]}>
          <ActivityIndicator size="large" color={COLORS.buttons} />
          <Text style={styles.loadingText}>Loading group members...</Text>
        </View>
      );
    }
  
    return (
      <>
        <Stack.Screen
          options={{
            headerTitle: '',
            headerBackVisible: true,
            headerStyle: { backgroundColor: COLORS.background },
            headerTintColor: COLORS.text,
            headerRight: () => (
              <TouchableOpacity onPress={handleSubmit} disabled={loadingSubmit}>
                <Text style={{ color: COLORS.buttons, marginRight: 10, fontSize: 16 }}>
                  {loadingSubmit ? 'Adding...' : 'Add'}
                </Text>
              </TouchableOpacity>
            ),
          }}
        />
        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.container}>
            {/* Type Toggle */}
            <View style={styles.switchCard}>
              {['expense', 'income', 'transfer'].map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setSelectedType(type as ExpenseType)}
                  style={[
                    styles.switchButton,
                    selectedType === type && styles.switchButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.switchText,
                      selectedType === type && styles.switchTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
  
            {/* Title */}
            <Text style={styles.label}>Title</Text>
            <TextInput
              placeholder="e.g., Lunch at Cafe"
              placeholderTextColor="#999"
              style={styles.input}
              value={title}
              onChangeText={setTitle}
            />
  
            {/* Description */}
            <Text style={styles.label}>Description</Text>
            <TextInput
              placeholder="Add notes about this transaction..."
              placeholderTextColor="#999"
              style={styles.input}
              value={description}
              onChangeText={setDescription}
            />
  
            {/* Amount */}
            <Text style={styles.label}>Amount</Text>
            <TextInput
              placeholder="e.g., 500"
              placeholderTextColor="#999"
              keyboardType="numeric"
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
            />
  
            {/* Paid By + Date */}
            <View style={styles.row}>
              <View style={styles.column}>
                <Text style={styles.label}>Paid By</Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={paidBy}
                    onValueChange={(val: string) => setPaidBy(val)}
                    dropdownIconColor={COLORS.text}
                    style={{ color: COLORS.text }}
                    itemStyle={{ fontSize: 14 }}
                  >
                    {groupMembers.map((member) => (
                      <Picker.Item label={member.name} value={member._id} key={member._id} />
                    ))}
                  </Picker>
                </View>
              </View>
  
              <View style={styles.column}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
                  <Text style={{ color: COLORS.text }}>{date.toDateString()}</Text>
                </TouchableOpacity>
              </View>
            </View>
  
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
              />
            )}
  
            {/* Transfer-specific Field */}
            {selectedType === 'transfer' && (
              <>
                <Text style={styles.label}>Transferred To</Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={transferredTo}
                    onValueChange={(val: string) => setTransferredTo(val)}
                    dropdownIconColor={COLORS.text}
                    style={{ color: COLORS.text }}
                  >
                    {groupMembers
                      .filter((member) => member._id !== paidBy)
                      .map((member) => (
                        <Picker.Item label={member.name} value={member._id} key={member._id} />
                      ))}
                  </Picker>
                </View>
              </>
            )}
  
            {/* Split Method (no label) */}
            {selectedType === 'expense' && (
              <>
                <View style={styles.switchCard}>
                  {['equal', 'parts', 'amounts'].map((method) => (
                    <TouchableOpacity
                      key={method}
                      onPress={() => setSplitMethod(method as SplitMethod)}
                      style={[
                        styles.switchButton,
                        splitMethod === method && styles.switchButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.switchText,
                          splitMethod === method && styles.switchTextActive,
                        ]}
                      >
                        {method.charAt(0).toUpperCase() + method.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
  
                <Text style={styles.label}>Split With</Text>
                {groupMembers.map((member) => {
                  const amountPerPerson = calculateAmountPerPerson(member._id);
  
                  return (
                    <View key={member._id} style={styles.splitCard}>
                      <Text style={{ color: COLORS.text }}>{member.name}</Text>
                      {splitMethod === 'parts' ? (
                        <View style={styles.partControls}>
                          <View style={styles.parts_amount}>
                            <Text style={{ color: COLORS.text, textAlign: 'right' }}>{parts[member._id]}x</Text>
                            <Text style={{ color: COLORS.text, textAlign: 'right' }}>
                              ₹{amountPerPerson}
                            </Text>
                          </View>
                          <TouchableOpacity onPress={() => decrementPart(member._id)} style={styles.pmButton}>
                            <Text style={styles.pmText}>-</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => incrementPart(member._id)} style={styles.pmButton}>
                            <Text style={styles.pmText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      ) : splitMethod === 'amounts' ? (
                        <TextInput
                          placeholder="0.00"
                          placeholderTextColor="#999"
                          keyboardType="numeric"
                          style={styles.amountinput}
                          value={customAmounts[member._id]}
                          onChangeText={(text) => handleCustomAmountChange(member._id, text)}
                        />
                      ) : (
                        <Text style={{ color: COLORS.text }}>₹{amountPerPerson}</Text>
                      )}
                    </View>
                  );
                })}
              </>
            )}
            {/* Add Expense Button (now integrated into headerRight) */}
          </ScrollView>
        </View>
      </>
    );
  }
  
  const styles = StyleSheet.create({
    container: {
      flexGrow: 1,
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
    switchCard: {
      flexDirection: 'row',
      backgroundColor: COLORS.boxes,
      borderRadius: 12,
      padding: 6,
      marginTop: 20,
      marginBottom: 10, // Added margin for spacing
    },
    switchButton: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    switchButtonActive: {
      backgroundColor: COLORS.buttons,
    },
    switchText: {
      color: COLORS.textSecondary,
      fontWeight: '500',
    },
    switchTextActive: {
      color: COLORS.text,
    },
    label: {
      color: COLORS.textSecondary,
      fontSize: 14,
      fontWeight: '500',
      marginTop: 12,
      marginBottom: 4,
    },
    input: {
      backgroundColor: COLORS.boxes,
      padding: 12,
      borderRadius: 10,
      color: COLORS.text,
      fontSize: 16,
      height: 44,
      justifyContent: 'center',
    },
    pickerWrapper: {
      backgroundColor: COLORS.boxes,
      borderRadius: 10,
      height: 44,
      overflow: 'hidden',
      justifyContent: 'center',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    column: {
      flex: 1,
    },
    splitCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: COLORS.boxes,
      padding: 12,
      borderRadius: 10,
      marginTop: 8,
      alignItems: 'center',
    },
    partControls: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    parts_amount: {
      marginRight: 10, // Space between amount and buttons
    },
    pmButton: {
      backgroundColor: '#888',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      marginLeft: 6,
    },
    amountinput: {
      color: COLORS.text,
      backgroundColor: '#2C2C2C',
      borderColor: '#333333',
      borderRadius: 10,
      width: '30%',
      textAlign: 'center',
      paddingVertical: 8, // Adjust padding for better look
    },
    pmText: {
      color: '#fff',
      fontSize: 16,
    },
    addButton: {
      backgroundColor: COLORS.buttons,
      paddingVertical: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      marginHorizontal: 16,
      marginBottom: 16,
      marginTop: 16,
    },
    addButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    }
  });