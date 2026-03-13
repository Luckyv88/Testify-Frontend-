import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '../services/api';
import ProgressLineChart from '../components/charts/ProgressLineChart';
import SubjectBarChart from '../components/charts/SubjectBarChart';
import TopicHeatmap from '../components/charts/TopicHeatmap';
import Badge from '../components/common/Badge';
import { CardSkeleton } from '../components/common/SkeletonLoader';
import { SUBJECTS } from '../utils/constants';

const Analytics = () => {
  const [selectedSubject, setSelectedSubject] = useState(null);

  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => analyticsAPI.getDashboard().then((r) => r.data.data),
  });

  const { data: subjectData, isLoading: subLoading } = useQuery({
    queryKey: ['subject-analytics', selectedSubject],
    queryFn: () => analyticsAPI.getSubject(selectedSubject).then((r) => r.data.data),
    enabled: !!selectedSubject,
  });

  const subjectCards = dashboard?.subjectCards || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-enter space-y-8">
      <h1 className="font-heading font-bold text-2xl text-white">Analytics</h1>

      {/* Subject comparison */}
      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6">
        <h2 className="font-heading font-semibold text-white mb-4">Subject Comparison</h2>
        {subjectCards.length > 0 ? <SubjectBarChart data={subjectCards} /> : <p className="text-slate-500 text-sm">No data yet</p>}
      </div>

      {/* Subject selector for detailed view */}
      <div>
        <h2 className="font-heading font-semibold text-white mb-4">Subject Deep Dive</h2>
        <div className="flex flex-wrap gap-2 mb-5">
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSubject(s.id)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${selectedSubject === s.id ? 'bg-brand-500 border-brand-400 text-white' : 'border-slate-600 text-slate-400 hover:border-slate-400'}`}
            >
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        {selectedSubject && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6">
              <h3 className="font-heading font-semibold text-white mb-4">Score Trend (Last 10 Tests)</h3>
              {subLoading ? <CardSkeleton /> : subjectData?.trend?.length > 0 ? (
                <ProgressLineChart data={subjectData.trend} />
              ) : <p className="text-slate-500 text-sm">No test data for this subject yet</p>}
            </div>

            <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6">
              <h3 className="font-heading font-semibold text-white mb-4">Topic Heatmap</h3>
              {subLoading ? <CardSkeleton /> : <TopicHeatmap topicScores={subjectData?.topicScores || {}} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
