import { motion } from 'framer-motion';

const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <motion.div
      className="loading-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="spinner" />
      <span className="loading-text">{text}</span>
    </motion.div>
  );
};

export default LoadingSpinner;
