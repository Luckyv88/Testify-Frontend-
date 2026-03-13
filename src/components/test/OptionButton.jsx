import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import { memo } from 'react';

const OptionButton = memo(({ label, text, selected, correct, wrong, disabled, onClick }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={clsx(
      'w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 font-body',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400',
      'flex items-start gap-3 group',
      !selected && !correct && !wrong && !disabled &&
        'bg-surface-3 border-slate-700 hover:border-brand-500 hover:bg-surface-4 cursor-pointer',
      selected && !correct && !wrong &&
        'bg-brand-500/20 border-brand-400 text-brand-200',
      correct &&
        'bg-success/15 border-success text-success animate-correct-flash',
      wrong && selected &&
        'bg-error/15 border-error text-error animate-wrong-flash',
      wrong && !selected &&
        'bg-surface-3 border-slate-700 opacity-50',
      disabled && !correct && !wrong && 'cursor-not-allowed opacity-60',
    )}
  >
    <span className={clsx(
      'flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-colors',
      selected && !correct && !wrong ? 'border-brand-400 text-brand-300' : 'border-slate-600 text-slate-400 group-hover:border-brand-500',
      correct ? 'border-success text-success bg-success/20' : '',
      wrong && selected ? 'border-error text-error bg-error/20' : '',
    )}>
      {label}
    </span>
    <span className="text-sm leading-relaxed pt-0.5">{text}</span>
  </button>
));

OptionButton.displayName = 'OptionButton';
OptionButton.propTypes = {
  label: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  selected: PropTypes.bool,
  correct: PropTypes.bool,
  wrong: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
};

export default OptionButton;
