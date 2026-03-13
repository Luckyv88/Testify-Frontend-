import PropTypes from 'prop-types';

const StreakCounter = ({ current, longest }) => (
  <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-5 flex items-center gap-4">
    <span className="text-4xl animate-streak-pulse" style={{ display: 'inline-block' }}>🔥</span>
    <div>
      <p className="text-3xl font-heading font-bold text-white">{current} <span className="text-base font-normal text-slate-400">day streak</span></p>
      <p className="text-xs text-slate-500 mt-0.5">Longest: {longest} days</p>
    </div>
  </div>
);

StreakCounter.propTypes = {
  current: PropTypes.number.isRequired,
  longest: PropTypes.number.isRequired,
};

export default StreakCounter;
