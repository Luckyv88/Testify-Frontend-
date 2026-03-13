export const SUBJECTS = [
  { id: 'c', label: 'C', icon: '⚙️', color: 'bg-blue-500/20 text-blue-400' },
  { id: 'cpp', label: 'C++', icon: '🔧', color: 'bg-blue-600/20 text-blue-300' },
  { id: 'python', label: 'Python', icon: '🐍', color: 'bg-yellow-500/20 text-yellow-400' },
  { id: 'java', label: 'Java', icon: '☕', color: 'bg-orange-500/20 text-orange-400' },
  { id: 'javascript', label: 'JavaScript', icon: '🟨', color: 'bg-yellow-400/20 text-yellow-300' },
  { id: 'nodejs', label: 'Node.js', icon: '🟢', color: 'bg-green-500/20 text-green-400' },
  { id: 'nextjs', label: 'Next.js', icon: '▲', color: 'bg-slate-400/20 text-slate-300' },
  { id: 'mongodb', label: 'MongoDB', icon: '🍃', color: 'bg-green-600/20 text-green-300' },
  { id: 'sql', label: 'SQL', icon: '🗄️', color: 'bg-cyan-500/20 text-cyan-400' },
];

export const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', color: 'text-green-400', bg: 'bg-green-500/20', multiplier: '1x XP' },
  { id: 'medium', label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/20', multiplier: '1.5x XP' },
  { id: 'hard', label: 'Hard', color: 'text-red-400', bg: 'bg-red-500/20', multiplier: '2x XP + Cert' },
];

export const QUESTION_COUNTS = [10, 20, 30];
export const MODES = [
  { id: 'practice', label: 'Practice', desc: 'No timer, review answers', icon: '📚' },
  { id: 'exam', label: 'Exam', desc: 'Timed, no going back', icon: '⏱️' },
];

export const PASS_THRESHOLD = 60;
export const CERT_THRESHOLD = 80;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  TEST_CONFIG: '/test/configure',
  TEST: '/test/:sessionId',
  TEST_RESULTS: '/test/:sessionId/results',
  HISTORY: '/history',
  HISTORY_DETAIL: '/history/:sessionId',
  ANALYTICS: '/analytics',
  BOOKMARKS: '/bookmarks',
  SMART_REVIEW: '/smart-review',
  CERTIFICATES: '/certificates',
  PROFILE: '/profile',
  ADMIN: '/admin',
};
