// backend/src/routes/groupRoutes.js
const express = require('express');
const { createGroup, getGroupsForUser } = require('../controllers/groupController');
// const { protect } = require('../middleware/authMiddleware'); // Uncomment when using authentication
const router = express.Router();

router.post('/', createGroup); // Add protect here: router.post('/', protect, createGroup);
router.get('/:userId', getGroupsForUser); // Add protect here: router.get('/:userId', protect, getGroupsForUser);

module.exports = router;