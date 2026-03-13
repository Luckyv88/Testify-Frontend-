import PropTypes from 'prop-types';
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../../utils/constants';
import Badge from '../common/Badge';

const SubjectCard = memo(({ subject, lastScore, avgScore, testsTaken, lastDifficulty }) => {
  const navigate = useNavigate();
  const subjectInfo = SUBJECTS.find((s) => s.id === subject);

  return (
    <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-5 hover:border-brand-500/50 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 group cursor-pointer"
      onClick={() => navigate('/test/configure', { state: { subject } })}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{subjectInfo?.icon || '📘'}</span>
          <div>
            <h3 className="font-heading font-semibold text-white">{subjectInfo?.label || subject}</h3>
            <p className="text-xs text-slate-400">{testsTaken} test{testsTaken !== 1 ? 's' : ''} taken</p>
          </div>
        </div>
        {lastDifficulty && <Badge variant={lastDifficulty}>{lastDifficulty}</Badge>}
      </div>

      <div className="flex items-end justify-between mt-4">
        <div>
          <p className="text-xs text-slate-500">Last Score</p>
          <p className="text-3xl font-heading font-bold text-white">{lastScore}<span className="text-base text-slate-400">%</span></p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Avg</p>
          <p className="text-lg font-semibold text-slate-300">{avgScore}%</p>
        </div>
      </div>

      <div className="mt-3 h-1 bg-surface-4 rounded-full overflow-hidden">
        <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${lastScore}%` }} />
      </div>
    </div>
  );
});

SubjectCard.displayName = 'SubjectCard';
SubjectCard.propTypes = {
  subject: PropTypes.string.isRequired,
  lastScore: PropTypes.number,
  avgScore: PropTypes.number,
  testsTaken: PropTypes.number,
  lastDifficulty: PropTypes.string,
};
SubjectCard.defaultProps = { lastScore: 0, avgScore: 0, testsTaken: 0 };

export default SubjectCard;
