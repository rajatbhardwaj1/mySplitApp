// backend/src/controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
// const bcrypt = require('bcryptjs'); // Uncomment when passwords are used

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '1d', // Token expires in 1 day
  });
};

// @desc    Register a new user (for initial username sign-up)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Please enter a name' });
  }

  try {
    const userExists = await User.findOne({ name });

    if (userExists) {
      // If user already exists, just "log them in" by returning user info and a token
      const token = generateToken(userExists._id);
      return res.status(200).json({
        _id: userExists._id,
        name: userExists.name,
        token,
      });
    }

    const user = await User.create({ name });

    if (user) {
      const token = generateToken(user._id);
      res.status(201).json({
        _id: user._id,
        name: user.name,
        token,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token (Login)
// @route   POST /api/auth/login
// @access  Public
// This will be used when you implement email/password login.
const loginUser = async (req, res) => {
  // const { email, password } = req.body;

  // try {
  //   const user = await User.findOne({ email });

  //   if (user && (await user.matchPassword(password))) {
  //     const token = generateToken(user._id);
  //     res.json({
  //       _id: user._id,
  //       name: user.name,
  //       email: user.email,
  //       token,
  //     });
  //   } else {
  //     res.status(401).json({ message: 'Invalid email or password' });
  //   }
  // } catch (error) {
  //   console.error("Error logging in user:", error);
  //   res.status(500).json({ message: 'Server error during login' });
  // }
  res.status(501).json({ message: 'Login not yet implemented with email/password.' });
};

module.exports = {
  registerUser,
  loginUser,
};