import PropTypes from 'prop-types';
import { clsx } from 'clsx';

const TimerBar = ({ timeRemaining, totalTime }) => {
  const percentage = totalTime > 0 ? (timeRemaining / totalTime) * 100 : 0;
  const mins = Math.floor(timeRemaining / 60);
  const secs = timeRemaining % 60;

  const colorClass = percentage > 60 ? 'bg-success' : percentage > 30 ? 'bg-warning' : 'bg-error';
  const pulseClass = percentage <= 30 ? 'animate-pulse' : '';

  return (
    <div className="flex items-center gap-3 bg-surface-2 border border-slate-700/50 rounded-xl px-4 py-2">
      <span className={clsx('text-sm font-mono font-bold tabular-nums', percentage <= 30 ? 'text-error' : 'text-slate-300')}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </span>
      <div className="flex-1 h-2 bg-surface-4 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-1000', colorClass, pulseClass)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

TimerBar.propTypes = {
  timeRemaining: PropTypes.number.isRequired,
  totalTime: PropTypes.number.isRequired,
};

export default TimerBar;
