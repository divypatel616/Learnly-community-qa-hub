const https = require('https');
const Chat = require('../models/Chat');

// Rate limiting map: userId -> { count, resetTime }
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10;

const getRateLimitStatus = (userId) => {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetTime: now + RATE_LIMIT_WINDOW_MS };
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }
  entry.count += 1;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - entry.count, resetTime: entry.resetTime };
};

// Helper function to make direct API calls to Gemini
const callGeminiAPI = (apiKey, prompt) => {
  return new Promise((resolve, reject) => {
    // Use gemini-2.5-flash which is available in the API
    const model = 'gemini-2.5-flash';
    const apiVersion = 'v1beta';
    
    const data = JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        maxOutputTokens: 1500,
        temperature: 0.7,
      }
    });
    
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/${apiVersion}/models/${model}:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json.error) {
            reject(new Error(json.error.message));
          } else if (json.candidates && json.candidates[0]) {
            resolve(json.candidates[0].content.parts[0].text);
          } else {
            reject(new Error('No response from AI'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });
    
    req.on('error', reject);
    req.write(data);
    req.end();
  });
};

exports.chat = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }
    if (message.trim().length > 4000) {
      return res.status(400).json({ success: false, message: 'Message exceeds 4000 character limit' });
    }

    const rateLimit = getRateLimitStatus(userId);
    if (!rateLimit.allowed) {
      const secondsLeft = Math.ceil((rateLimit.resetTime - Date.now()) / 1000);
      return res.status(429).json({ success: false, message: `Rate limit exceeded. Please wait ${secondsLeft} seconds.`, retryAfter: secondsLeft });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ success: false, message: 'AI service is not configured. Set GEMINI_API_KEY.' });
    }

    let chat = await Chat.findOne({ userId: req.user._id });
    if (!chat) chat = new Chat({ userId: req.user._id, messages: [] });

    const userMessage = { role: 'user', content: message.trim(), timestamp: new Date() };
    chat.messages.push(userMessage);

    // Get recent messages for context (last 10)
    const recentMessages = chat.messages.slice(-10);
    
    // System prompt
    const systemPrompt = 'You are Learnly AI, a helpful assistant. Keep responses concise.';
    
    // Build conversation history
    let fullPrompt = systemPrompt + '\n\n';
    for (const m of recentMessages) {
      if (m.role === 'user') {
        fullPrompt += 'User: ' + m.content + '\n';
      } else if (m.role === 'assistant') {
        fullPrompt += 'AI: ' + m.content + '\n';
      }
    }
    fullPrompt += 'User: ' + message.trim() + '\nAI:';

    // Call Gemini API directly using REST
    const aiContent = await callGeminiAPI(process.env.GEMINI_API_KEY, fullPrompt);
    
    const aiMessage = { role: 'assistant', content: aiContent, timestamp: new Date() };
    chat.messages.push(aiMessage);
    await chat.save();

    res.json({ success: true, message: aiMessage, rateLimit: { remaining: rateLimit.remaining, resetTime: rateLimit.resetTime } });
  } catch (error) {
    console.error('AI Chat error:', error.message);
    console.error('Error stack:', error.stack);
    if (error.status === 401) return res.status(503).json({ success: false, message: 'AI API authentication failed.' });
    if (error.status === 429) return res.status(503).json({ success: false, message: 'AI service is temporarily overloaded. Please try again.' });
    if (error.status >= 500) return res.status(503).json({ success: false, message: 'AI service is experiencing issues. Please try again later.' });
    res.status(500).json({ success: false, message: 'Failed to process chat message. Please try again.' });
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const chat = await Chat.findOne({ userId: req.user._id }).select('messages').lean();
    res.json({ success: true, messages: chat ? chat.messages : [] });
  } catch (error) {
    console.error('Get chat history error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to load chat history' });
  }
};

exports.clearChatHistory = async (req, res) => {
  try {
    await Chat.deleteOne({ userId: req.user._id });
    rateLimitMap.delete(req.user._id.toString());
    res.json({ success: true, message: 'Chat history cleared successfully' });
  } catch (error) {
    console.error('Clear chat history error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to clear chat history' });
  }
};
