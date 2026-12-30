const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Vote = require('../models/Vote');
const User = require('../models/User');
const Notification = require('../models/Notification');
const View = require('../models/View');

// @desc    Create question
// @route   POST /api/questions
exports.createQuestion = async (req, res) => {
  try {
    const { title, body, tags } = req.body;

    const question = await Question.create({
      title,
      body,
      tags: tags || [],
      author: req.user._id
    });

    // Increment user's question count
    await User.findByIdAndUpdate(req.user._id, { $inc: { questionsCount: 1, reputation: 5 } });

    const populated = await Question.findById(question._id).populate('author', 'username avatar reputation');

    res.status(201).json({ success: true, question: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all questions with filters
// @route   GET /api/questions
exports.getQuestions = async (req, res) => {
  try {
    const { page = 1, limit = 5, search, sort = 'newest', tag } = req.query;
    const query = {};

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Filter by tag
    if (tag) {
      query.tags = tag.toLowerCase();
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'votes':
        sortOption = { votes: -1, createdAt: -1 };
        break;
      case 'unanswered':
        query.answersCount = 0;
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const total = await Question.countDocuments(query);
    const questions = await Question.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('author', 'username avatar reputation');

    res.json({
      success: true,
      questions,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single question
// @route   GET /api/questions/:id
exports.getQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'username avatar reputation');

    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Determine viewer identifier: authenticated user or IP address
    const viewerId = req.user ? req.user._id : null;
    const viewerIp = req.ip || req.connection.remoteAddress || null;
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

    // Check for a recent view from the same user or IP
    let recentViewQuery = { question: question._id, viewedAt: { $gte: thirtyMinutesAgo } };
    if (viewerId) {
      recentViewQuery.user = viewerId;
    } else {
      recentViewQuery.ip = viewerIp;
    }

    const recentView = await View.findOne(recentViewQuery);

    if (!recentView) {
      // New valid view — increment count and record the visit
      question.views += 1;
      await question.save();

      await View.create({
        question: question._id,
        user: viewerId,
        ip: viewerIp,
        viewedAt: new Date()
      });
    }

    // Get user's vote on this question if authenticated
    let userVote = null;
    if (req.user) {
      const vote = await Vote.findOne({ user: req.user._id, targetType: 'Question', targetId: question._id });
      userVote = vote ? vote.value : null;
    }

    res.json({ success: true, question, userVote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update question
// @route   PUT /api/questions/:id
exports.updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, body, tags } = req.body;
    question.title = title || question.title;
    question.body = body || question.body;
    question.tags = tags || question.tags;
    await question.save();

    const updated = await Question.findById(question._id).populate('author', 'username avatar reputation');
    res.json({ success: true, question: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete question
// @route   DELETE /api/questions/:id
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Delete all related answers, votes, notifications
    await Answer.deleteMany({ question: question._id });
    await Vote.deleteMany({ targetId: question._id, targetType: 'Question' });
    await Notification.deleteMany({ question: question._id });
    await Question.findByIdAndDelete(question._id);

    // Decrement user's question count
    await User.findByIdAndUpdate(req.user._id, { $inc: { questionsCount: -1, reputation: -5 } });

    res.json({ success: true, message: 'Question deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Vote on question
// @route   POST /api/questions/:id/vote
exports.voteQuestion = async (req, res) => {
  try {
    const { value } = req.body; // 1 or -1
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot vote on your own question' });
    }

    const existingVote = await Vote.findOne({
      user: req.user._id,
      targetType: 'Question',
      targetId: question._id
    });

    let voteChange = 0;

    if (existingVote) {
      if (existingVote.value === value) {
        // Remove vote (toggle off)
        await Vote.findByIdAndDelete(existingVote._id);
        voteChange = -value;
      } else {
        // Change vote direction
        existingVote.value = value;
        await existingVote.save();
        voteChange = value * 2;
      }
    } else {
      // New vote
      await Vote.create({
        user: req.user._id,
        targetType: 'Question',
        targetId: question._id,
        value
      });
      voteChange = value;
    }

    question.votes += voteChange;
    await question.save();

    // Update author reputation
    await User.findByIdAndUpdate(question.author, { $inc: { reputation: voteChange * 10 } });

    // Get updated vote state
    const userVote = await Vote.findOne({ user: req.user._id, targetType: 'Question', targetId: question._id });

    res.json({
      success: true,
      votes: question.votes,
      userVote: userVote ? userVote.value : null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload image for question
// @route   POST /api/questions/upload-image
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ success: true, url: imageUrl });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
