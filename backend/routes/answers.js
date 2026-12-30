const router = require('express').Router();
const {
  createAnswer, getAnswers, updateAnswer,
  deleteAnswer, acceptAnswer, voteAnswer
} = require('../controllers/answerController');
const { auth, optionalAuth } = require('../middleware/auth');

router.post('/', auth, createAnswer);
router.get('/question/:questionId', optionalAuth, getAnswers);
router.put('/:id', auth, updateAnswer);
router.delete('/:id', auth, deleteAnswer);
router.put('/:id/accept', auth, acceptAnswer);
router.post('/:id/vote', auth, voteAnswer);

module.exports = router;
