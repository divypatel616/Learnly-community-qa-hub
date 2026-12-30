const Answer = require('../models/Answer');
const Question = require('../models/Question');
const Vote = require('../models/Vote');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create answer
// @route   POST /api/answers
exports.createAnswer = async (req, res) => {
  try {
    const { body, questionId } = req.body;

    const question = await Question.findById(questionId).populate('author', 'username');
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const answer = await Answer.create({
      body,
      question: questionId,
      author: req.user._id
    });

    // Update question answer count
    question.answersCount += 1;
    await question.save();

    // Increment user's answer count & reputation
    await User.findByIdAndUpdate(req.user._id, { $inc: { answersCount: 1, reputation: 10 } });

    // Send notification to question author (if not answering own question)
    if (question.author._id.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: question.author._id,
        sender: req.user._id,
        type: 'answer',
        question: questionId,
        message: `${req.user.username} answered your question: "${question.title}"`
      });
    }

    // Check for @mentions in body
    const mentionRegex = /@(\w+)/g;
    let match;
    const mentionedUsers = new Set();
    while ((match = mentionRegex.exec(body)) !== null) {
      mentionedUsers.add(match[1]);
    }

    for (const username of mentionedUsers) {
      const mentionedUser = await User.findOne({ username });
      if (mentionedUser && mentionedUser._id.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: mentionedUser._id,
          sender: req.user._id,
          type: 'mention',
          question: questionId,
          message: `${req.user.username} mentioned you in an answer on "${question.title}"`
        });
      }
    }

    const populated = await Answer.findById(answer._id).populate('author', 'username avatar reputation');
    res.status(201).json({ success: true, answer: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get answers for a question
// @route   GET /api/answers/question/:questionId
exports.getAnswers = async (req, res) => {
  try {
    const answers = await Answer.find({ question: req.params.questionId })
      .sort({ isAccepted: -1, votes: -1, createdAt: -1 })
      .populate('author', 'username avatar reputation');

    // Get user votes for all answers if authed
    let userVotes = {};
    if (req.user) {
      const answerIds = answers.map(a => a._id);
      const votes = await Vote.find({
        user: req.user._id,
        targetType: 'Answer',
        targetId: { $in: answerIds }
      });
      votes.forEach(v => { userVotes[v.targetId.toString()] = v.value; });
    }

    res.json({ success: true, answers, userVotes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update answer
// @route   PUT /api/answers/:id
exports.updateAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    if (answer.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    answer.body = req.body.body;
    await answer.save();

    const updated = await Answer.findById(answer._id).populate('author', 'username avatar reputation');
    res.json({ success: true, answer: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete answer
// @route   DELETE /api/answers/:id
exports.deleteAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    if (answer.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Update question
    const question = await Question.findById(answer.question);
    if (question) {
      question.answersCount -= 1;
      if (question.acceptedAnswer && question.acceptedAnswer.toString() === answer._id.toString()) {
        question.acceptedAnswer = null;
      }
      await question.save();
    }

    // Delete related votes
    await Vote.deleteMany({ targetId: answer._id, targetType: 'Answer' });
    await Answer.findByIdAndDelete(answer._id);

    // Decrement user's answer count
    await User.findByIdAndUpdate(req.user._id, { $inc: { answersCount: -1, reputation: -10 } });

    res.json({ success: true, message: 'Answer deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Accept answer
// @route   PUT /api/answers/:id/accept
exports.acceptAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    const question = await Question.findById(answer.question);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Only question owner can accept
    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the question author can accept an answer' });
    }

    // Toggle acceptance
    if (question.acceptedAnswer && question.acceptedAnswer.toString() === answer._id.toString()) {
      // Unaccept
      question.acceptedAnswer = null;
      answer.isAccepted = false;
      await User.findByIdAndUpdate(answer.author, { $inc: { reputation: -25 } });
    } else {
      // Unaccept previous if exists
      if (question.acceptedAnswer) {
        await Answer.findByIdAndUpdate(question.acceptedAnswer, { isAccepted: false });
        const prevAnswer = await Answer.findById(question.acceptedAnswer);
        if (prevAnswer) {
          await User.findByIdAndUpdate(prevAnswer.author, { $inc: { reputation: -25 } });
        }
      }
      // Accept new
      question.acceptedAnswer = answer._id;
      answer.isAccepted = true;
      await User.findByIdAndUpdate(answer.author, { $inc: { reputation: 25 } });

      // Notify answer author
      if (answer.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: answer.author,
          sender: req.user._id,
          type: 'accepted',
          question: question._id,
          message: `Your answer was accepted on "${question.title}"`
        });
      }
    }

    await question.save();
    await answer.save();

    res.json({ success: true, answer, acceptedAnswer: question.acceptedAnswer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Vote on answer
// @route   POST /api/answers/:id/vote
exports.voteAnswer = async (req, res) => {
  try {
    const { value } = req.body;
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
      return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    if (answer.author.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot vote on your own answer' });
    }

    const existingVote = await Vote.findOne({
      user: req.user._id,
      targetType: 'Answer',
      targetId: answer._id
    });

    let voteChange = 0;

    if (existingVote) {
      if (existingVote.value === value) {
        await Vote.findByIdAndDelete(existingVote._id);
        voteChange = -value;
      } else {
        existingVote.value = value;
        await existingVote.save();
        voteChange = value * 2;
      }
    } else {
      await Vote.create({
        user: req.user._id,
        targetType: 'Answer',
        targetId: answer._id,
        value
      });
      voteChange = value;
    }

    answer.votes += voteChange;
    await answer.save();

    await User.findByIdAndUpdate(answer.author, { $inc: { reputation: voteChange * 10 } });

    const userVote = await Vote.findOne({ user: req.user._id, targetType: 'Answer', targetId: answer._id });

    res.json({
      success: true,
      votes: answer.votes,
      userVote: userVote ? userVote.value : null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
