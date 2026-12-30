const User = require('../models/User');
const Question = require('../models/Question');
const Answer = require('../models/Answer');

// @desc    Get user profile
// @route   GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        reputation: user.reputation,
        questionsCount: user.questionsCount,
        answersCount: user.answersCount,
        level: user.getReputationLevel(),
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { username, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check username uniqueness
    if (username && username !== user.username) {
      const existing = await User.findOne({ username });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Username already taken' });
      }
      user.username = username;
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    // Handle avatar upload
    if (req.file) {
      user.avatar = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    await user.save();

    res.json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        reputation: user.reputation,
        questionsCount: user.questionsCount,
        answersCount: user.answersCount,
        level: user.getReputationLevel(),
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's questions
// @route   GET /api/users/questions
exports.getUserQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar reputation');

    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's answers
// @route   GET /api/users/answers
exports.getUserAnswers = async (req, res) => {
  try {
    const answers = await Answer.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .populate('question', 'title')
      .populate('author', 'username avatar reputation');

    res.json({ success: true, answers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get public user profile by id
// @route   GET /api/users/:id
exports.getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        avatar: user.avatar,
        reputation: user.reputation,
        questionsCount: user.questionsCount,
        answersCount: user.answersCount,
        level: user.getReputationLevel(),
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
