// backend/src/controllers/expenseController.js
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const User = require('../models/User'); // To find user IDs by name

// Helper function to calculate shares based on split method
const calculateShares = async (amount, splitMethod, involvedMembers, parts, customAmounts) => {
  const shares = [];
  let totalCustomAmount = 0;

  if (splitMethod === 'amounts' && customAmounts) {
    // Validate if customAmounts cover all involvedMembers and sum up to total amount
    for (const member of involvedMembers) {
      const customShare = customAmounts[member.name];
      if (typeof customShare !== 'number') {
        throw new Error(`Custom amount not provided for ${member.name}`);
      }
      totalCustomAmount += customShare;
      shares.push({ userId: member._id, share: customShare });
    }
    if (Math.abs(totalCustomAmount - amount) > 0.01) { // Allow for floating point inaccuracies
      throw new Error(`Custom amounts sum (${totalCustomAmount}) does not match total amount (${amount}).`);
    }
  } else if (splitMethod === 'parts' && parts) {
    const totalParts = Object.values(parts).reduce((sum, p) => sum + p, 0);
    if (totalParts === 0) {
      throw new Error('Total parts cannot be zero.');
    }
    for (const member of involvedMembers) {
      const userParts = parts[member.name] || 0;
      const share = (amount * userParts) / totalParts;
      shares.push({ userId: member._id, share: share });
    }
  } else { // Default to 'equal' split
    const equalShare = amount / involvedMembers.length;
    for (const member of involvedMembers) {
      shares.push({ userId: member._id, share: equalShare });
    }
  }
  return shares;
};

// @desc    Add a new expense/income/transfer to a group
// @route   POST /api/groups/:groupId/expenses
// @access  Private (once authMiddleware is active)
const addExpense = async (req, res) => {
  const { groupId } = req.params;
  const {
    title,
    description,
    amount,
    paidByUserName, // Frontend sends username, we need to find ID
    date,
    type,
    splitMethod,
    involvedUserNames, // Frontend sends usernames, we need to find IDs
    parts, // For 'parts' split method
    customAmounts, // For 'amounts' split method
    transferredToUserName, // For 'transfer' type
  } = req.body;

  try {
    const group = await Group.findById(groupId).populate('participants', 'name');
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Find User IDs for paidBy, involvedUsers, and transferredTo
    const paidByUser = group.participants.find(p => p.name === paidByUserName);
    if (!paidByUser) {
      return res.status(400).json({ message: 'Paid By user not found in group.' });
    }

    let involvedUsers = [];
    if (involvedUserNames && involvedUserNames.length > 0) {
      involvedUsers = group.participants.filter(p => involvedUserNames.includes(p.name));
      if (involvedUsers.length !== involvedUserNames.length) {
        return res.status(400).json({ message: 'One or more involved users not found in group.' });
      }
    } else {
      // If no specific involved users, assume all group participants are involved
      involvedUsers = group.participants;
    }

    let expenseData = {
      groupId,
      title,
      description,
      amount: Number(amount),
      paidBy: paidByUser._id,
      date: new Date(date),
      type,
    };

    if (type === 'expense') {
      expenseData.splitMethod = splitMethod;
      expenseData.involvedUsers = await calculateShares(
        Number(amount),
        splitMethod,
        involvedUsers,
        parts,
        customAmounts
      );
    } else if (type === 'transfer') {
      const transferredToUser = group.participants.find(p => p.name === transferredToUserName);
      if (!transferredToUser) {
        return res.status(400).json({ message: 'Transferred To user not found in group.' });
      }
      expenseData.transferredTo = transferredToUser._id;
      // For transfers, the involvedUsers array can represent the two parties involved
      // or simply be omitted if the model handles it via paidBy and transferredTo.
      // For simplicity, we'll just use paidBy and transferredTo for transfers.
    } else if (type === 'income') {
      // For income, 'paidBy' is the recipient of the income.
      // involvedUsers could be empty or represent who shared the income.
      // For simplicity, we'll assume income goes to 'paidBy' and doesn't split.
      expenseData.involvedUsers = [{ userId: paidByUser._id, share: Number(amount) }];
    }

    const newExpense = await Expense.create(expenseData);

    // Add expense to group's expenses array
    group.expenses.push(newExpense._id);
    await group.save();

    res.status(201).json(newExpense);
  } catch (error) {
    console.error("Error adding expense:", error);
    res.status(500).json({ message: error.message || 'Server error during expense creation' });
  }
};

// @desc    Mark a settlement as paid by creating a new transfer expense
// @route   POST /api/groups/:groupId/settlements/mark-paid
// @access  Private (once authMiddleware is active)
const markSettlementPaid = async (req, res) => {
  const { groupId } = req.params;
  const { owesUserId, isOwedUserId, amount } = req.body;

  if (!owesUserId || !isOwedUserId || !amount) {
    return res.status(400).json({ message: 'Missing settlement details (owesUserId, isOwedUserId, amount).' });
  }

  try {
    const group = await Group.findById(groupId).populate('participants', 'name');
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    // Verify both users are participants in the group
    const owesUser = group.participants.find(p => p._id.toString() === owesUserId);
    const isOwedUser = group.participants.find(p => p._id.toString() === isOwedUserId); // Correct variable name

    if (!owesUser || !isOwedUser) {
      return res.status(400).json({ message: 'One or both users involved in settlement not found in group.' });
    }

    // Create a new 'transfer' expense to record the payment
    const settlementTransfer = await Expense.create({
      groupId,
      // Corrected typo: changed 'isOowedUser.name' to 'isOwedUser.name'
      title: `Settlement: ${owesUser.name} paid ${isOwedUser.name}`,
      description: 'Recorded payment to settle a balance.',
      amount: Number(amount),
      paidBy: owesUser._id, // The user who paid
      transferredTo: isOwedUser._id, // The user who received the payment
      type: 'transfer',
      date: new Date(), // Date of settlement
    });

    // Add the new transfer expense to the group's expenses array
    group.expenses.push(settlementTransfer._id);
    await group.save();

    res.status(200).json({ message: 'Settlement marked as paid successfully!', transfer: settlementTransfer });

  } catch (error) {
    console.error("Error marking settlement as paid:", error);
    res.status(500).json({ message: error.message || 'Server error marking settlement as paid.' });
  }
};


// @desc    Get all expenses for a specific group
// @route   GET /api/groups/:groupId/expenses
// @access  Private
const getExpensesByGroup = async (req, res) => {
  const { groupId } = req.params;

  try {
    const expenses = await Expense.find({ groupId })
      .populate('paidBy', 'name') // Populate the name of the user who paid
      .populate('involvedUsers.userId', 'name') // Populate names of involved users
      .populate('transferredTo', 'name') // Populate name for transfers
      .sort({ date: -1, createdAt: -1 }); // Sort by date descending, then creation date

    if (!expenses) {
      return res.status(404).json({ message: 'No expenses found for this group.' });
    }
    res.status(200).json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ message: 'Server error fetching expenses' });
  }
};

// @desc    Get details of a single expense
// @route   GET /api/groups/:groupId/expenses/:expenseId
// @access  Private
const getExpenseDetails = async (req, res) => {
  const { groupId, expenseId } = req.params;

  try {
    const expense = await Expense.findOne({ _id: expenseId, groupId })
      .populate('paidBy', 'name')
      .populate('involvedUsers.userId', 'name')
      .populate('transferredTo', 'name');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found in this group.' });
    }
    res.status(200).json(expense);
  } catch (error) {
    console.error("Error fetching expense details:", error);
    res.status(500).json({ message: 'Server error fetching expense details' });
  }
};

// @desc    Calculate balances for a group
// @route   GET /api/groups/:groupId/balances
// @access  Private
const getGroupBalances = async (req, res) => {
  const { groupId } = req.params;

  try {
    const group = await Group.findById(groupId).populate('participants', 'name');
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const expenses = await Expense.find({ groupId });

    // Initialize balances for all group participants
    const balances = {};
    group.participants.forEach(p => {
      balances[p._id.toString()] = {
        userId: p._id,
        name: p.name,
        amount: 0, // Net balance (amount paid - amount owed)
      };
    });

    expenses.forEach(expense => {
      const paidById = expense.paidBy.toString();

      if (expense.type === 'expense') {
        // Person who paid gets the amount added to their balance
        balances[paidById].amount += expense.amount;

        // Subtract each involved user's share from their balance
        expense.involvedUsers.forEach(involved => {
          const involvedUserId = involved.userId.toString();
          balances[involvedUserId].amount -= involved.share;
        });
      } else if (expense.type === 'income') {
        // Income is added to the person who 'paid' (received) it
        balances[paidById].amount += expense.amount;
      } else if (expense.type === 'transfer') {
        const transferredToId = expense.transferredTo.toString();
        // Person who paid (sender) decreases their balance
        balances[paidById].amount -= expense.amount;
        // Person who received increases their balance
        balances[transferredToId].amount += expense.amount;
      }
    });

    // Convert balances object to an array and round amounts
    const resultBalances = Object.values(balances).map(b => ({
      ...b,
      amount: parseFloat(b.amount.toFixed(2)), // Round to 2 decimal places
    }));

    res.status(200).json(resultBalances);

  } catch (error) {
    console.error("Error calculating group balances:", error);
    res.status(500).json({ message: 'Server error calculating balances' });
  }
};

// @desc    Get settlement suggestions for a group
// @route   GET /api/groups/:groupId/settlements
// @access  Private
const getSettlementSuggestions = async (req, res) => {
  const { groupId } = req.params;

  try {
    const group = await Group.findById(groupId).populate('participants', 'name');
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const expenses = await Expense.find({ groupId });

    const netBalances = {};
    group.participants.forEach(p => {
      netBalances[p._id.toString()] = { userId: p._id, name: p.name, balance: 0 };
    });

    expenses.forEach(expense => {
      const paidById = expense.paidBy.toString();

      if (expense.type === 'expense') {
        netBalances[paidById].balance += expense.amount;
        expense.involvedUsers.forEach(involved => {
          const involvedUserId = involved.userId.toString();
          netBalances[involvedUserId].balance -= involved.share;
        });
      } else if (expense.type === 'income') {
        netBalances[paidById].balance += expense.amount;
      } else if (expense.type === 'transfer') {
        const transferredToId = expense.transferredTo.toString();
        netBalances[paidById].balance -= expense.amount;
        netBalances[transferredToId].balance += expense.amount;
      }
    });

    let debtors = []; // People who owe money (negative balance)
    let creditors = []; // People who are owed money (positive balance)

    Object.values(netBalances).forEach(userBalance => {
      const roundedBalance = parseFloat(userBalance.balance.toFixed(2));
      if (roundedBalance < 0) {
        debtors.push({ ...userBalance, balance: Math.abs(roundedBalance) }); // Store as positive for easier calculation
      } else if (roundedBalance > 0) {
        creditors.push({ ...userBalance, balance: roundedBalance });
      }
    });

    // Sort debtors and creditors for optimal settlement (optional, but good practice)
    debtors.sort((a, b) => b.balance - a.balance); // Largest debt first
    creditors.sort((a, b) => b.balance - a.balance); // Largest credit first

    const settlements = [];

    while (debtors.length > 0 && creditors.length > 0) {
      const debtor = debtors[0];
      const creditor = creditors[0];

      const amountToSettle = Math.min(debtor.balance, creditor.balance);

      settlements.push({
        owesUserId: debtor.userId,
        owesUserName: debtor.name,
        isOwedUserId: creditor.userId,
        isOwedUserName: creditor.name,
        amount: parseFloat(amountToSettle.toFixed(2)),
      });

      debtor.balance -= amountToSettle;
      creditor.balance -= amountToSettle;

      if (debtor.balance <= 0.01) { // Use a small epsilon for floating point comparison
        debtors.shift(); // Debtor has paid off their share
      }
      if (creditor.balance <= 0.01) {
        creditors.shift(); // Creditor has been paid back
      }
    }

    res.status(200).json(settlements);

  } catch (error) {
    console.error("Error calculating settlement suggestions:", error);
    res.status(500).json({ message: 'Server error calculating settlement suggestions' });
  }
};


module.exports = {
  addExpense,
  getExpensesByGroup,
  getExpenseDetails,
  getGroupBalances,
  getSettlementSuggestions,
  markSettlementPaid,
};
