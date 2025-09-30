// backend/src/controllers/groupController.js
const Group = require('../models/Group');
const User = require('../models/User'); // To find user IDs by name

// @desc    Create a new group
// @route   POST /api/groups
// @access  Private (once authMiddleware is active)
const createGroup = async (req, res) => {
  const { title, participantNames } = req.body;

  if (!title || !participantNames || !Array.isArray(participantNames) || participantNames.length === 0) {
    return res.status(400).json({ message: 'Please provide a title and at least one participant.' });
  }

  try {
    // Find or create participants by name
    const participantIds = [];
    for (const name of participantNames) {
      let user = await User.findOne({ name });
      if (!user) {
        // If user doesn't exist, create them
        user = await User.create({ name });
      }
      participantIds.push(user._id);
    }

    // You might want to automatically add the current user (req.user._id) to the participants
    // if you implement authentication. For now, participants come directly from the frontend input.

    const newGroup = await Group.create({
      title,
      participants: participantIds,
      // createdBy: req.user._id, // Uncomment when using authentication
    });

    // Populate participant names for the response
    const populatedGroup = await Group.findById(newGroup._id).populate('participants', 'name');

    res.status(201).json(populatedGroup);
  } catch (error) {
    console.error("Error creating group:", error);
    res.status(500).json({ message: 'Server error during group creation' });
  }
};

// @desc    Get all groups for a specific user
// @route   GET /api/groups/:userId
// @access  Private (once authMiddleware is active)
const getGroupsForUser = async (req, res) => {
  const { userId } = req.params; // Get userId from URL parameter

  try {
    const groups = await Group.find({ participants: userId })
      .populate('participants', 'name'); // Populate participant names

    if (!groups) {
      return res.status(404).json({ message: 'No groups found for this user.' });
    }
    res.status(200).json(groups);
  } catch (error) {
    console.error("Error fetching groups:", error);
    res.status(500).json({ message: 'Server error fetching groups' });
  }
};

module.exports = {
  createGroup,
  getGroupsForUser,
};