import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiPlusCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import QuestionCard from '../components/QuestionCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/questions', {
        params: { page: currentPage, limit: 5, search, sort }
      });
      setQuestions(data.questions);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, sort]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Debounced search
  useEffect(() => {
    setCurrentPage(1);
  }, [search, sort]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const filters = [
    { key: 'newest', label: 'Newest' },
    { key: 'votes', label: 'Most Voted' },
    { key: 'unanswered', label: 'Unanswered' }
  ];

  return (
    <div>
      <motion.div
        className="home-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1>All Questions</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            {total} question{total !== 1 ? 's' : ''} in the community
          </p>
        </div>
        {user && (
          <Link to="/ask-question" className="btn btn-accent btn-lg">
            <FiPlusCircle /> Ask Question
          </Link>
        )}
      </motion.div>

      <motion.div
        className="feed-controls"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={handleSearch}
            id="search-questions"
          />
        </div>

        <div className="filter-tabs">
          {filters.map(f => (
            <button
              key={f.key}
              className={`filter-tab ${sort === f.key ? 'active' : ''}`}
              onClick={() => setSort(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </motion.div>

      {loading ? (
        <LoadingSpinner text="Fetching questions..." />
      ) : questions.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="empty-state-icon">🌌</div>
          <h3>No questions found</h3>
          <p>{search ? 'Try a different search term' : 'Be the first to ask a question!'}</p>
          {user && (
            <Link to="/ask-question" className="btn btn-primary">
              <FiPlusCircle /> Ask a Question
            </Link>
          )}
        </motion.div>
      ) : (
        <>
          {questions.map((q, i) => (
            <QuestionCard key={q._id} question={q} index={i} />
          ))}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};

export default Home;
