import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Trash2, Sparkles, Loader2 } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ReactMarkdown from 'react-markdown';

const AIChatbot = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get('/ai/chat-history');
      if (res.data.success) {
        setMessages(res.data.messages || []);
      }
    } catch {
      setError('Failed to load chat history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && user) {
      loadHistory();
    }
  }, [isOpen, user, loadHistory]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMessage = { _id: Date.now().toString(), role: 'user', content: input.trim(), timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setError(null);
    setIsTyping(true);
    try {
      const res = await API.post('/ai/chat', { message: userMessage.content });
      if (res.data.success) {
        setMessages(prev => [...prev, res.data.message]);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to get AI response. Please try again.';
      setError(errMsg);
      setMessages(prev => [...prev, { _id: 'error-' + Date.now(), role: 'assistant', content: '⚠️ ' + errMsg, timestamp: new Date().toISOString() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear your chat history?')) return;
    try {
      await API.delete('/ai/chat-history');
      setMessages([]);
      setError(null);
    } catch {
      setError('Failed to clear chat history');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!user) return null;

  return (
    <div className="ai-chatbot-wrapper">
      <motion.button
        className="ai-chat-toggle"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        {!isOpen && messages.length === 0 && (
          <span className="ai-chat-badge"><Sparkles size={10} /></span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="ai-chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="ai-chat-header">
              <div className="ai-chat-header-info">
                <div className="ai-chat-avatar"><Bot size={20} /></div>
                <div>
                  <h4>Learnly AI</h4>
                  <span className="ai-chat-status"><span className="status-dot"></span>Online</span>
                </div>
              </div>
              <div className="ai-chat-actions">
                <button className="ai-chat-action-btn" onClick={handleClear} title="Clear chat history"><Trash2 size={16} /></button>
                <button className="ai-chat-action-btn" onClick={() => setIsOpen(false)} title="Close chat"><X size={18} /></button>
              </div>
            </div>

            <div className="ai-chat-messages" ref={chatContainerRef}>
              {loading && messages.length === 0 ? (
                <div className="ai-chat-loading"><Loader2 size={28} className="spin" /><p>Loading history...</p></div>
              ) : messages.length === 0 ? (
                <div className="ai-chat-empty">
                  <Bot size={48} className="ai-chat-empty-icon" />
                  <h5>Welcome to Learnly AI</h5>
                  <p>I am your personal AI assistant. Ask me anything about coding, learning, or general questions!</p>
                  <div className="ai-chat-suggestions">
                    {['Explain React hooks','Help me debug my code','What is MongoDB aggregation?','Give me study tips'].map(s => (
                      <button key={s} className="ai-chat-suggestion" onClick={() => { setInput(s); inputRef.current?.focus(); }}>{s}</button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="ai-chat-message-list">
                  {messages.map((msg, index) => (
                    <motion.div key={msg._id || index} className={'ai-chat-message ' + msg.role} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                      <div className="ai-chat-message-avatar">
                        {msg.role === 'user' ? (user.avatar ? <img src={user.avatar} alt="You" draggable={false} /> : <User size={14} />) : <Bot size={14} />}
                      </div>
                      <div className="ai-chat-message-content">
                        <div className="ai-chat-message-bubble">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                        <span className="ai-chat-message-time">{formatTime(msg.timestamp)}</span>
                      </div>
                    </motion.div>
                  ))}

{isTyping && (
                    <motion.div className="ai-chat-message assistant typing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <div className="ai-chat-message-avatar"><Bot size={14} /></div>
                      <div className="ai-chat-message-content">
                        <div className="ai-chat-message-bubble typing-bubble">
                          <span className="typing-indicator"><span></span><span></span><span></span></span>
                          <span className="typing-text">AI is typing</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="ai-chat-input-area">
              {error && <div className="ai-chat-error-bar">{error}</div>}
              <div className="ai-chat-input-wrapper">
                <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Type your message..." disabled={isTyping} className="ai-chat-input" />
                <motion.button className="ai-chat-send-btn" onClick={handleSend} disabled={!input.trim() || isTyping} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Send size={18} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIChatbot;