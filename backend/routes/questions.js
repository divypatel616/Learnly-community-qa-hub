const router = require('express').Router();
const {
  createQuestion, getQuestions, getQuestion,
  updateQuestion, deleteQuestion, voteQuestion, uploadImage
} = require('../controllers/questionController');
const { auth, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getQuestions);
router.get('/:id', optionalAuth, getQuestion);
router.post('/', auth, createQuestion);
router.put('/:id', auth, updateQuestion);
router.delete('/:id', auth, deleteQuestion);
router.post('/:id/vote', auth, voteQuestion);
router.post('/upload-image', auth, upload.single('image'), uploadImage);

module.exports = router;
