import { motion } from 'framer-motion';
import { FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const VoteButtons = ({ votes, userVote, onVote, vertical = true }) => {
  const { user } = useAuth();

  const handleVote = (value) => {
    if (!user) {
      toast.error('Please log in to vote');
      return;
    }
    onVote(value);
  };

  return (
    <div className={vertical ? 'vote-column' : 'vote-column'} style={!vertical ? { flexDirection: 'row' } : {}}>
      <motion.button
        className={`vote-btn ${userVote === 1 ? 'active-up' : ''}`}
        onClick={() => handleVote(1)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1 }}
        aria-label="Upvote"
      >
        <FiChevronUp />
      </motion.button>

      <motion.span
        className="vote-count"
        key={votes}
        initial={{ scale: 1.3, color: '#22D3EE' }}
        animate={{ scale: 1, color: '#F1F5F9' }}
        transition={{ duration: 0.3 }}
      >
        {votes}
      </motion.span>

      <motion.button
        className={`vote-btn ${userVote === -1 ? 'active-down' : ''}`}
        onClick={() => handleVote(-1)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1 }}
        aria-label="Downvote"
      >
        <FiChevronDown />
      </motion.button>
    </div>
  );
};

export default VoteButtons;
