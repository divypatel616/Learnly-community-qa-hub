const router = require('express').Router();
const {
  getProfile, updateProfile, getUserQuestions,
  getUserAnswers, getPublicProfile
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, upload.single('avatar'), updateProfile);
router.get('/questions', auth, getUserQuestions);
router.get('/answers', auth, getUserAnswers);
router.get('/:id', getPublicProfile);

module.exports = router;
