import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import API from '../api/axios';
import RichTextEditor from '../components/RichTextEditor';
import TagInput from '../components/TagInput';
import LoadingSpinner from '../components/LoadingSpinner';

const EditQuestion = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const { data } = await API.get(`/questions/${id}`);
        setTitle(data.question.title);
        setBody(data.question.body);
        setTags(data.question.tags || []);
      } catch (err) {
        toast.error('Question not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || title.trim().length < 10) {
      toast.error('Title must be at least 10 characters');
      return;
    }
    if (!body.trim() || body === '<p><br></p>') {
      toast.error('Please add a description');
      return;
    }

    setSaving(true);
    try {
      await API.put(`/questions/${id}`, { title, body, tags });
      toast.success('Question updated! ✨');
      navigate(`/questions/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update question');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading question..." />;

  return (
    <div className="ask-page">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        Edit Question
      </motion.h1>

      <motion.div
        className="glass-card ask-form"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-title">Title</label>
            <input
              id="edit-title"
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>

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

          <div className="form-group">
            <label className="form-label">Tags</label>
            <TagInput value={tags} onChange={setTags} />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(`/questions/${id}`)}>
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditQuestion;
