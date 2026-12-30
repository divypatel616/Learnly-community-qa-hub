export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
};

export const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num?.toString() || '0';
};

export const stripHtml = (html) => {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

export const getReputationLevel = (reputation) => {
  if (reputation >= 500) return { level: 'Expert', class: 'level-expert' };
  if (reputation >= 100) return { level: 'Contributor', class: 'level-contributor' };
  return { level: 'Beginner', class: 'level-beginner' };
};

export const defaultTags = [
  'javascript', 'python', 'react', 'node.js', 'css', 'html',
  'typescript', 'mongodb', 'sql', 'git', 'docker', 'api',
  'express', 'next.js', 'vue.js', 'angular', 'java', 'c++',
  'rust', 'go', 'aws', 'linux', 'algorithms', 'database',
  'graphql', 'redis', 'testing', 'devops', 'security', 'performance'
];
