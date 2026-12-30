import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2, FiCheck, FiClock, FiEye, FiMessageCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import VoteButtons from '../components/VoteButtons';
import RichTextEditor from '../components/RichTextEditor';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate } from '../utils/helpers';

const QuestionDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [userVote, setUserVote] = useState(null);
  const [answerVotes, setAnswerVotes] = useState({});
  const [loading, setLoading] = useState(true);

  // Answer form
  const [answerBody, setAnswerBody] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [previewAnswer, setPreviewAnswer] = useState(false);

  useEffect(() => {
    fetchQuestion();
    fetchAnswers();
  }, [id]);

  const fetchQuestion = async () => {
    try {
      const { data } = await API.get(`/questions/${id}`);
      setQuestion(data.question);
      setUserVote(data.userVote);
    } catch (err) {
      toast.error('Question not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnswers = async () => {
    try {
      const { data } = await API.get(`/answers/question/${id}`);
      setAnswers(data.answers);
      setAnswerVotes(data.userVotes || {});
    } catch (err) {
      console.error('Failed to fetch answers');
    }
  };

  const handleQuestionVote = async (value) => {
    try {
      const { data } = await API.post(`/questions/${id}/vote`, { value });
      setQuestion(prev => ({ ...prev, votes: data.votes }));
      setUserVote(data.userVote);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Vote failed');
    }
  };

  const handleAnswerVote = async (answerId, value) => {
    try {
      const { data } = await API.post(`/answers/${answerId}/vote`, { value });
      setAnswers(prev =>
        prev.map(a => a._id === answerId ? { ...a, votes: data.votes } : a)
      );
      setAnswerVotes(prev => ({ ...prev, [answerId]: data.userVote }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Vote failed');
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answerBody.trim() || answerBody === '<p><br></p>') {
      toast.error('Please write an answer');
      return;
    }

    setSubmittingAnswer(true);
    try {
      await API.post('/answers', { body: answerBody, questionId: id });
      toast.success('Answer posted! 💡');
      setAnswerBody('');
      setPreviewAnswer(false);
      fetchAnswers();
      setQuestion(prev => ({ ...prev, answersCount: (prev.answersCount || 0) + 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post answer');
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleAcceptAnswer = async (answerId) => {
    try {
      const { data } = await API.put(`/answers/${answerId}/accept`);
      setQuestion(prev => ({ ...prev, acceptedAnswer: data.acceptedAnswer }));
      setAnswers(prev =>
        prev.map(a => ({
          ...a,
          isAccepted: a._id === data.acceptedAnswer
        }))
      );
      toast.success(data.acceptedAnswer ? 'Answer accepted! ✅' : 'Answer unaccepted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept answer');
    }
  };

  const handleDeleteQuestion = async () => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await API.delete(`/questions/${id}`);
      toast.success('Question deleted');
      navigate('/');
    } catch (err) {
      toast.error('Failed to delete question');
    }
  };

  const handleDeleteAnswer = async (answerId) => {
    if (!window.confirm('Are you sure you want to delete this answer?')) return;
    try {
      await API.delete(`/answers/${answerId}`);
      toast.success('Answer deleted');
      fetchAnswers();
      setQuestion(prev => ({ ...prev, answersCount: Math.max(0, (prev.answersCount || 1) - 1) }));
    } catch (err) {
      toast.error('Failed to delete answer');
    }
  };

  if (loading) return <LoadingSpinner text="Loading question..." />;
  if (!question) return null;

  const isOwner = user && question.author?._id === user._id;

  return (
    <div className="question-detail">
      {/* Question Header */}
      <motion.div
        className="glass-card question-detail-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="question-detail-title">{question.title}</h1>

        <div className="question-detail-meta">
          <span><FiClock size={14} /> Asked {formatDate(question.createdAt)}</span>
          <span><FiEye size={14} /> {question.views} views</span>
          <span><FiMessageCircle size={14} /> {question.answersCount} answers</span>
        </div>

        {question.tags?.length > 0 && (
          <div className="tags-list" style={{ marginTop: '16px' }}>
            {question.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Question Body + Votes */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <div className="question-detail-body">
          <VoteButtons
            votes={question.votes}
            userVote={userVote}
            onVote={handleQuestionVote}
          />

          <div className="question-content">
            <div
              className="rich-text-content"
              dangerouslySetInnerHTML={{ __html: question.body }}
            />

            {isOwner && (
              <div className="question-actions">
                <Link to={`/edit-question/${id}`} className="btn btn-ghost btn-sm">
                  <FiEdit2 /> Edit
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={handleDeleteQuestion} style={{ color: 'var(--danger)' }}>
                  <FiTrash2 /> Delete
                </button>
              </div>
            )}

            <div className="answer-footer" style={{ borderTop: 'none', paddingTop: '8px' }}>
              <div className="answer-author">
                {question.author?.avatar ? (
                  <img src={question.author.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--primary)' }} />
                ) : (
                  <span className="question-meta-avatar-placeholder" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                    {question.author?.username?.charAt(0).toUpperCase()}
                  </span>
                )}
                <span>
                  Asked by <span className="author-name">{question.author?.username}</span>
                  {' · '}{formatDate(question.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Answers Section */}
      <motion.div
        className="answers-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="answers-header">
          {answers.length} Answer{answers.length !== 1 ? 's' : ''}
        </h2>

        {answers.map((answer, i) => (
          <motion.div
            key={answer._id}
            className={`glass-card answer-card ${answer.isAccepted ? 'accepted' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, duration: 0.3 }}
          >
            <div className="answer-body-wrapper">
              <VoteButtons
                votes={answer.votes}
                userVote={answerVotes[answer._id] || null}
                onVote={(value) => handleAnswerVote(answer._id, value)}
              />

              <div className="answer-content">
                {answer.isAccepted && (
                  <div className="accepted-badge" style={{ marginBottom: '12px' }}>
                    <FiCheck /> Accepted Answer
                  </div>
                )}

                <div
                  className="rich-text-content"
                  dangerouslySetInnerHTML={{ __html: answer.body }}
                />

                <div className="answer-footer">
                  <div className="answer-author">
                    {answer.author?.avatar ? (
                      <img src={answer.author.avatar} alt="" style={{ width: 24, height: 24, borderRadius: '50%', border: '1px solid var(--primary)' }} />
                    ) : (
                      <span className="question-meta-avatar-placeholder">
                        {answer.author?.username?.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span>
                      <span className="author-name">{answer.author?.username}</span>
                      {' · '}{formatDate(answer.createdAt)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {/* Accept button (only for question owner) */}
                    {isOwner && (
                      <button
                        className={`accept-btn ${answer.isAccepted ? 'btn-success' : 'btn-secondary'}`}
                        onClick={() => handleAcceptAnswer(answer._id)}
                        style={{
                          background: answer.isAccepted ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                          color: answer.isAccepted ? 'var(--success)' : 'var(--text-muted)',
                          border: `1px solid ${answer.isAccepted ? 'rgba(16, 185, 129, 0.3)' : 'var(--border)'}`
                        }}
                      >
                        <FiCheck /> {answer.isAccepted ? 'Accepted' : 'Accept'}
                      </button>
                    )}

                    {/* Edit/Delete (only for answer author) */}
                    {user && answer.author?._id === user._id && (
                      <>
                        <Link to={`/edit-answer/${answer._id}`} className="btn btn-ghost btn-sm">
                          <FiEdit2 />
                        </Link>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeleteAnswer(answer._id)}
                          style={{ color: 'var(--danger)' }}
                        >
                          <FiTrash2 />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Post Answer */}
      {user ? (
        <motion.div
          className="post-answer-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
              Your Answer
            </h3>

            <form onSubmit={handleSubmitAnswer}>
              <div className="preview-toggle">
                <button
                  type="button"
                  className={!previewAnswer ? 'active' : ''}
                  onClick={() => setPreviewAnswer(false)}
                >
                  Write
                </button>
                <button
                  type="button"
                  className={previewAnswer ? 'active' : ''}
                  onClick={() => setPreviewAnswer(true)}
                >
                  Preview
                </button>
              </div>

              {previewAnswer ? (
                <div className="glass-card preview-box" style={{ marginBottom: '16px' }}>
                  {answerBody && answerBody !== '<p><br></p>' ? (
                    <div className="rich-text-content" dangerouslySetInnerHTML={{ __html: answerBody }} />
                  ) : (
                    <p style={{ color: 'var(--text-muted)' }}>Nothing to preview yet...</p>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: '16px' }}>
                  <RichTextEditor
                    value={answerBody}
                    onChange={setAnswerBody}
                    placeholder="Write your answer here... Use @username to mention someone"
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submittingAnswer}
              >
                {submittingAnswer ? 'Posting...' : 'Post Your Answer'}
              </button>
            </form>
          </div>
        </motion.div>
      ) : (
        <motion.div
          className="glass-card"
          style={{ padding: '32px', textAlign: 'center', marginTop: '32px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
            You need to be logged in to answer this question
          </p>
          <Link to="/login" className="btn btn-primary">Sign In to Answer</Link>
        </motion.div>
      )}
    </div>
  );
};

export default QuestionDetail;
