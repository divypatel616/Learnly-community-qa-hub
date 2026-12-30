import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import API from '../api/axios';
import RichTextEditor from '../components/RichTextEditor';
import LoadingSpinner from '../components/LoadingSpinner';

const EditAnswer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [body, setBody] = useState('');
  const [questionId, setQuestionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const fetchAnswer = async () => {
      try {
        // We need to get the answer details - fetch from question answers
        const { data } = await API.put(`/answers/${id}`, { body: '' });
        // This will fail, but let's use a GET approach instead
      } catch (err) {
        // Fallback: just load the editor
      }
    };

    // Since we don't have a direct GET answer endpoint, 
    // we'll get it from localStorage or navigate back
    const savedAnswer = sessionStorage.getItem(`edit_answer_${id}`);
    if (savedAnswer) {
      const parsed = JSON.parse(savedAnswer);
      setBody(parsed.body);
      setQuestionId(parsed.questionId);
      setLoading(false);
    } else {
      // Try fetching through all answers of a question
      setLoading(false);
      toast.info('Please edit from the question page');
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!body.trim() || body === '<p><br></p>') {
      toast.error('Please enter your answer');
      return;
    }

    setSaving(true);
    try {
      await API.put(`/answers/${id}`, { body });
      toast.success('Answer updated! ✨');
      sessionStorage.removeItem(`edit_answer_${id}`);
      if (questionId) {
        navigate(`/questions/${questionId}`);
      } else {
        navigate(-1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update answer');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading answer..." />;

  return (
    <div className="ask-page">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        Edit Answer
      </motion.h1>

      <motion.div
        className="glass-card ask-form"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Your Answer</label>

            <div className="preview-toggle">
              <button type="button" className={!preview ? 'active' : ''} onClick={() => setPreview(false)}>
                Write
              </button>
              <button type="button" className={preview ? 'active' : ''} onClick={() => setPreview(true)}>
                Preview
              </button>
            </div>

            {preview ? (
              <div className="glass-card preview-box">
                <div className="rich-text-content" dangerouslySetInnerHTML={{ __html: body }} />
              </div>
            ) : (
              <RichTextEditor value={body} onChange={setBody} />
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditAnswer;
