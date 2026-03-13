import PropTypes from 'prop-types';
import { clsx } from 'clsx';

const getHeatColor = (accuracy) => {
  if (accuracy >= 80) return 'bg-success/70 text-green-100';
  if (accuracy >= 60) return 'bg-success/40 text-green-200';
  if (accuracy >= 40) return 'bg-yellow-500/40 text-yellow-200';
  if (accuracy >= 20) return 'bg-error/40 text-red-200';
  return 'bg-error/70 text-red-100';
};

const TopicHeatmap = ({ topicScores }) => {
  const topics = Object.entries(topicScores || {});
  if (topics.length === 0) return <p className="text-slate-500 text-sm py-4">No topic data yet.</p>;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
      {topics.map(([topic, data]) => (
        <div
          key={topic}
          className={clsx('rounded-xl p-3 text-center transition-transform hover:scale-105', getHeatColor(data.accuracy))}
          title={`${data.correct}/${data.total} correct`}
        >
          <p className="text-xs font-medium truncate">{topic}</p>
          <p className="text-lg font-bold">{data.accuracy}%</p>
        </div>
      ))}
    </div>
  );
};

TopicHeatmap.propTypes = { topicScores: PropTypes.object };

export default TopicHeatmap;
