import PropTypes from 'prop-types';

const ProgressBar = ({ current, total }) => {
  const pct = total > 0 ? ((current + 1) / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-400 mb-1.5">
        <span>{current + 1} of {total}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-1.5 bg-surface-4 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

ProgressBar.propTypes = { current: PropTypes.number.isRequired, total: PropTypes.number.isRequired };

export default ProgressBar;
