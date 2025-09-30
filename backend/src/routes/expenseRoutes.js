// backend/src/routes/expenseRoutes.js
const express = require('express');
const {
  addExpense,
  getExpensesByGroup,
  getExpenseDetails,
  getGroupBalances,
  getSettlementSuggestions,
  markSettlementPaid,
} = require('../controllers/expenseController');
// const { protect } = require('../middleware/authMiddleware'); // Uncomment when using authentication
const router = express.Router({ mergeParams: true }); // mergeParams allows access to parent route params like :groupId

// Routes for expenses within a specific group
router.route('/:groupId/expenses')
  .post(addExpense) // Add protect here: .post(protect, addExpense)
  .get(getExpensesByGroup); // Add protect here: .get(protect, getExpensesByGroup)

router.route('/:groupId/expenses/:expenseId')
  .get(getExpenseDetails); // Add protect here: .get(protect, getExpenseDetails)

// Routes for balances and settlements within a specific group
router.route('/:groupId/balances')
  .get(getGroupBalances); // Add protect here: .get(protect, getGroupBalances)

router.route('/:groupId/settlements')
  .get(getSettlementSuggestions); // Add protect here: .get(protect, getSettlementSuggestions)

// New route to mark a settlement as paid
router.route('/:groupId/settlements/mark-paid')
.post(markSettlementPaid); // Add protect here: .post(protect, markSettlementPaid)


module.exports = router;