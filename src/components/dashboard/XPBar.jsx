import PropTypes from 'prop-types';
import { getLevel, getXpProgress, getXpToNextLevel } from '../../utils/calcXP';

const XPBar = ({ xp }) => {
  const level = getLevel(xp);
  const progress = getXpProgress(xp);
  const toNext = getXpToNextLevel(xp);

  return (
    <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xp-DEFAULT font-bold text-lg">⚡ Level {level}</span>
        </div>
        <span className="text-sm text-slate-400">{xp.toLocaleString()} XP total</span>
      </div>
      <div className="h-2.5 bg-surface-4 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-xp-glow to-xp-DEFAULT rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-1.5">{toNext} XP to Level {level + 1}</p>
    </div>
  );
};

XPBar.propTypes = { xp: PropTypes.number.isRequired };

export default XPBar;
