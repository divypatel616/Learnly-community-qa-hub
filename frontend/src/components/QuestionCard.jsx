import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatDate, formatNumber, stripHtml } from '../utils/helpers';

const QuestionCard = ({ question, index = 0 }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      className="glass-card question-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      onClick={() => navigate(`/questions/${question._id}`)}
    >
      <div className="question-card-header">
        <div className="question-stats">
          <div className="stat-box stat-votes">
            <span className="stat-number">{formatNumber(question.votes)}</span>
            <span className="stat-label">votes</span>
          </div>
          <div className={`stat-box stat-answers ${question.acceptedAnswer ? 'has-accepted' : ''}`}>
            <span className="stat-number">{formatNumber(question.answersCount)}</span>
            <span className="stat-label">answers</span>
          </div>
          <span className="stat-views">{formatNumber(question.views)} views</span>
        </div>

        <div className="question-card-body">
          <h3 className="question-card-title">{question.title}</h3>
          <p className="question-card-excerpt">
            {stripHtml(question.body).slice(0, 150)}
          </p>

          <div className="question-card-footer">
            <div className="tags-list">
              {question.tags?.slice(0, 4).map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
              {question.tags?.length > 4 && (
                <span className="tag">+{question.tags.length - 4}</span>
              )}
            </div>

            <div className="question-meta">
              {question.author?.avatar ? (
                <img
                  src={question.author.avatar}
                  alt={question.author.username}
                  className="question-meta-avatar"
                />
              ) : (
                <span className="question-meta-avatar-placeholder">
                  {question.author?.username?.charAt(0).toUpperCase()}
                </span>
              )}
              <span>
                <a onClick={(e) => e.stopPropagation()}>
                  {question.author?.username}
                </a>
                {' · '}
                {formatDate(question.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuestionCard;
