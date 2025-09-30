// backend/src/models/Expense.js
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  paidBy: { // User who paid the total amount
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  type: { // 'expense', 'income', 'transfer'
    type: String,
    enum: ['expense', 'income', 'transfer'],
    default: 'expense',
  },
  splitMethod: { // 'equal', 'parts', 'amounts' (only for type 'expense')
    type: String,
    enum: ['equal', 'parts', 'amounts'],
    default: 'equal',
  },
  // For 'expense' type, how the amount is split among involved users
  involvedUsers: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      share: { // The amount this user owes/is responsible for
        type: Number,
        required: true,
      },
      // For 'amounts' split method, this might be the exact amount they are paying.
      // For 'equal'/'parts', this is their calculated share.
    }
  ],
  // For 'transfer' type, who received the money
  transferredTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() { return this.type === 'transfer'; }, // Required only if type is 'transfer'
  },
}, { timestamps: true });

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;