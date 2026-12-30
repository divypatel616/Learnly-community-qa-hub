const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const aiChatController = require('../controllers/aiChatController');

// All routes require authentication
router.post('/chat', auth, aiChatController.chat);
router.get('/chat-history', auth, aiChatController.getChatHistory);
router.delete('/chat-history', auth, aiChatController.clearChatHistory);

module.exports = router;
