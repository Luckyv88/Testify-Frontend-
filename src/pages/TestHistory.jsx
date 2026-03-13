import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { testsAPI } from '../services/api';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { TableRowSkeleton } from '../components/common/SkeletonLoader';
import { formatDate, formatDuration } from '../utils/formatDate';
import { SUBJECTS } from '../utils/constants';
import { clsx } from 'clsx';

const TestHistory = () => {
  const navigate = useNavigate();
  const [cursor, setCursor] = useState(null);
  const [allSessions, setAllSessions] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  const { isLoading, isFetching, refetch } = useQuery({
    queryKey: ['test-history', cursor],
    queryFn: async () => {
      const res = await testsAPI.getHistory({ cursor, limit: 10 });
      const { sessions } = res.data.data;
      const meta = res.data.meta;
      if (cursor) {
        setAllSessions((prev) => [...prev, ...sessions]);
      } else {
        setAllSessions(sessions);
      }
      setHasMore(meta.hasMore);
      return sessions;
    },
  });

  const getSubjectLabel = (id) => SUBJECTS.find((s) => s.id === id)?.label || id;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-page-enter">
      <h1 className="font-heading font-bold text-2xl text-white mb-6">Test History</h1>

      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="hidden sm:grid grid-cols-6 gap-4 px-5 py-3 border-b border-slate-700/50 text-xs text-slate-500 uppercase tracking-wider">
          <span className="col-span-2">Subject</span>
          <span>Difficulty</span>
          <span>Score</span>
          <span>Time</span>
          <span>Date</span>
        </div>

        {isLoading ? (
          [...Array(5)].map((_, i) => <TableRowSkeleton key={i} />)
        ) : allSessions.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-white font-semibold">No tests yet</p>
            <p className="text-slate-400 text-sm mt-1 mb-4">Your completed tests will appear here</p>
            <Button size="sm" onClick={() => navigate('/test/configure')}>Take a Test</Button>
          </div>
        ) : (
          allSessions.map((session) => (
            <div
              key={session._id}
              onClick={() => navigate(`/history/${session._id}`)}
              className="grid grid-cols-2 sm:grid-cols-6 gap-4 px-5 py-4 border-b border-slate-700/30 hover:bg-surface-3 cursor-pointer transition-colors text-sm"
            >
              <span className="col-span-2 font-medium text-white">{getSubjectLabel(session.subject)}</span>
              <Badge variant={session.difficulty}>{session.difficulty}</Badge>
              <span className={clsx('font-bold', session.percentage >= 60 ? 'text-success' : 'text-error')}>
                {session.percentage}%
              </span>
              <span className="text-slate-400">{formatDuration(session.totalTimeTaken)}</span>
              <span className="text-slate-400">{formatDate(session.createdAt)}</span>
            </div>
          ))
        )}
      </div>

      {hasMore && (
        <div className="text-center mt-4">
          <Button variant="secondary" loading={isFetching}
            onClick={() => setCursor(allSessions[allSessions.length - 1]?._id)}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};

export default TestHistory;
