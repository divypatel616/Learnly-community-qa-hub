import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import API from '../api/axios';
import RichTextEditor from '../components/RichTextEditor';
import TagInput from '../components/TagInput';

const AskQuestion = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a question title');
      return;
    }
    if (!body.trim() || body === '<p><br></p>') {
      toast.error('Please add a description to your question');
      return;
    }
    if (title.trim().length < 10) {
      toast.error('Title must be at least 10 characters');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/questions', { title, body, tags });
      toast.success('Question posted! 🚀');
      navigate(`/questions/${data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ask-page">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        Ask a Question
      </motion.h1>

      <motion.div
        className="glass-card ask-form"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="question-title">
              Title
            </label>
            <input
              id="question-title"
              type="text"
              className="form-input"
              placeholder="e.g., How to center a div in CSS?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
            <span className="form-hint">
              Be specific and imagine you're asking another developer
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>

            <div className="preview-toggle">
              <button
                type="button"
                className={!preview ? 'active' : ''}
                onClick={() => setPreview(false)}
              >
                Write
              </button>
              <button
                type="button"
                className={preview ? 'active' : ''}
                onClick={() => setPreview(true)}
              >
                Preview
              </button>
            </div>

            {preview ? (
              <div className="glass-card preview-box">
                {body && body !== '<p><br></p>' ? (
                  <div
                    className="rich-text-content"
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Nothing to preview yet...</p>
                )}
              </div>
            ) : (
              <RichTextEditor
                value={body}
                onChange={setBody}
                placeholder="Describe your question in detail. Include code, error messages, and what you've tried..."
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <TagInput value={tags} onChange={setTags} />
            <span className="form-hint">
              Add up to 5 tags to describe what your question is about
            </span>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? 'Posting...' : 'Post Question'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AskQuestion;
