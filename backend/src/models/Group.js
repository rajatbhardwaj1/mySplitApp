// backend/src/models/Group.js
const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    }
  ],
  // Add a field to store references to expenses within this group
  expenses: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expense',
    }
  ],
}, { timestamps: true });

const Group = mongoose.model('Group', groupSchema);
module.exports = Group;