import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { analyticsAPI } from '../services/api';
import StreakCounter from '../components/dashboard/StreakCounter';
import XPBar from '../components/dashboard/XPBar';
import WeakAreaBanner from '../components/dashboard/WeakAreaBanner';
import SubjectCard from '../components/dashboard/SubjectCard';
import Button from '../components/common/Button';
import { CardSkeleton } from '../components/common/SkeletonLoader';

const Dashboard = () => {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => analyticsAPI.getDashboard().then((r) => r.data.data),
  });
  const { data: weakData } = useQuery({
    queryKey: ['weak-areas'],
    queryFn: () => analyticsAPI.getWeakAreas().then((r) => r.data.data),
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-enter">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Welcome back, {data?.user?.name?.split(' ')[0] || 'Student'} 👋</p>
        </div>
        <Button onClick={() => navigate('/test/configure')}>Take a Test</Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {isLoading ? (
          <><CardSkeleton /><CardSkeleton /></>
        ) : (
          <>
            <StreakCounter current={data?.user?.streak?.current || 0} longest={data?.user?.streak?.longest || 0} />
            <XPBar xp={data?.user?.xp || 0} />
          </>
        )}
      </div>

      {/* Weak area banner */}
      {weakData?.weakAreas?.length > 0 && (
        <div className="mb-6">
          <WeakAreaBanner weakAreas={weakData.weakAreas} />
        </div>
      )}

      {/* Subject cards */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading font-semibold text-white">Your Subjects</h2>
        <Button size="sm" variant="ghost" onClick={() => navigate('/analytics')}>View Analytics</Button>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : data?.subjectCards?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.subjectCards.map((card) => (
            <SubjectCard key={card.subject} {...card} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface-2 border border-slate-700/50 rounded-2xl">
          <p className="text-4xl mb-3">📚</p>
          <p className="text-white font-semibold">No tests taken yet</p>
          <p className="text-slate-400 text-sm mt-1 mb-4">Start your first test to see your progress here</p>
          <Button size="sm" onClick={() => navigate('/test/configure')}>Take Your First Test</Button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
