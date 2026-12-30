import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCamera, FiSave, FiAward, FiHelpCircle, FiMessageSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import QuestionCard from '../components/QuestionCard';
import { getReputationLevel, formatDate } from '../utils/helpers';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('questions');
  const [username, setUsername] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [myQuestions, setMyQuestions] = useState([]);
  const [myAnswers, setMyAnswers] = useState([]);
  const [loadingContent, setLoadingContent] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (activeTab === 'questions') fetchMyQuestions();
    else if (activeTab === 'answers') fetchMyAnswers();
  }, [activeTab]);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get('/users/profile');
      setProfile(data.user);
      setUsername(data.user.username);
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyQuestions = async () => {
    setLoadingContent(true);
    try {
      const { data } = await API.get('/users/questions');
      setMyQuestions(data.questions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchMyAnswers = async () => {
    setLoadingContent(true);
    try {
      const { data } = await API.get('/users/answers');
      setMyAnswers(data.answers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleSaveUsername = async () => {
    if (!username.trim() || username.trim().length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }

    setSaving(true);
    try {
      const { data } = await API.put('/users/profile', { username: username.trim() });
      setProfile(data.user);
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const { data } = await API.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(data.user);
      updateUser(data.user);
      toast.success('Avatar updated! 🎨');
    } catch (err) {
      toast.error('Failed to upload avatar');
    }
  };

  if (loading) return <LoadingSpinner text="Loading profile..." />;
  if (!profile) return null;

  const repLevel = getReputationLevel(profile.reputation);

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <motion.div
        className="glass-card profile-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="profile-avatar-section">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.username} className="profile-avatar" />
          ) : (
            <div className="profile-avatar-placeholder">
              {profile.username?.charAt(0).toUpperCase()}
            </div>
          )}
          <label className="profile-avatar-upload" title="Change avatar">
            <FiCamera size={14} color="white" />
            <input type="file" accept="image/*" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div>
          {editing ? (
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center', marginBottom: '8px' }}>
              <input
                type="text"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ maxWidth: '200px', textAlign: 'center' }}
                autoFocus
              />
              <button className="btn btn-primary btn-sm" onClick={handleSaveUsername} disabled={saving}>
                <FiSave /> {saving ? '...' : 'Save'}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(false); setUsername(profile.username); }}>
                Cancel
              </button>
            </div>
          ) : (
            <h2
              className="profile-username"
              onClick={() => setEditing(true)}
              style={{ cursor: 'pointer' }}
              title="Click to edit"
            >
              {profile.username}
            </h2>
          )}

          <p className="profile-email">{profile.email}</p>

          <span className={`profile-level-badge ${repLevel.class}`}>
            <FiAward size={14} /> {repLevel.level}
          </span>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '8px' }}>
            Member since {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="profile-stats">
          <motion.div
            className="profile-stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="profile-stat-value">{profile.reputation}</div>
            <div className="profile-stat-label">Reputation</div>
          </motion.div>
          <motion.div
            className="profile-stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="profile-stat-value">{profile.questionsCount}</div>
            <div className="profile-stat-label">Questions</div>
          </motion.div>
          <motion.div
            className="profile-stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="profile-stat-value">{profile.answersCount}</div>
            <div className="profile-stat-label">Answers</div>
          </motion.div>
        </div>
      </motion.div>

      {/* Content Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        <div className="profile-tabs">
          <button
            className={`profile-tab ${activeTab === 'questions' ? 'active' : ''}`}
            onClick={() => setActiveTab('questions')}
          >
            <FiHelpCircle style={{ marginRight: 4, verticalAlign: 'middle' }} />
            My Questions
          </button>
          <button
            className={`profile-tab ${activeTab === 'answers' ? 'active' : ''}`}
            onClick={() => setActiveTab('answers')}
          >
            <FiMessageSquare style={{ marginRight: 4, verticalAlign: 'middle' }} />
            My Answers
          </button>
        </div>

        {loadingContent ? (
          <LoadingSpinner text="Loading..." />
        ) : activeTab === 'questions' ? (
          myQuestions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">❓</div>
              <h3>No questions yet</h3>
              <p>Start by asking your first question!</p>
              <button className="btn btn-primary" onClick={() => navigate('/ask-question')}>
                Ask a Question
              </button>
            </div>
          ) : (
            myQuestions.map((q, i) => (
              <QuestionCard key={q._id} question={q} index={i} />
            ))
          )
        ) : (
          myAnswers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <h3>No answers yet</h3>
              <p>Help the community by answering questions!</p>
              <button className="btn btn-primary" onClick={() => navigate('/')}>
                Browse Questions
              </button>
            </div>
          ) : (
            myAnswers.map((answer, i) => (
              <motion.div
                key={answer._id}
                className="glass-card"
                style={{ padding: '20px', marginBottom: '12px', cursor: 'pointer' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                onClick={() => answer.question && navigate(`/questions/${answer.question._id || answer.question}`)}
                whileHover={{ borderColor: 'rgba(124, 58, 237, 0.5)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '8px', color: 'var(--accent)' }}>
                      {answer.question?.title || 'Question'}
                    </h4>
                    <div
                      className="rich-text-content"
                      style={{ fontSize: '0.85rem', maxHeight: '60px', overflow: 'hidden' }}
                      dangerouslySetInnerHTML={{ __html: answer.body }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '50px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-light)' }}>{answer.votes}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>votes</span>
                    {answer.isAccepted && (
                      <span style={{ color: 'var(--success)', fontSize: '1rem' }}>✓</span>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {formatDate(answer.createdAt)}
                </div>
              </motion.div>
            ))
          )
        )}
      </motion.div>
    </div>
  );
};

export default Profile;
