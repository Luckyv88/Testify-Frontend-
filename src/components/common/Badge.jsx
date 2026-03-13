import PropTypes from 'prop-types';
import { clsx } from 'clsx';

const variants = {
  easy: 'bg-green-500/20 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  hard: 'bg-red-500/20 text-red-400 border-red-500/30',
  success: 'bg-success/20 text-success border-success/30',
  error: 'bg-error/20 text-error border-error/30',
  brand: 'bg-brand-500/20 text-brand-300 border-brand-500/30',
  neutral: 'bg-surface-4 text-slate-300 border-slate-600',
};

const Badge = ({ variant = 'neutral', className, children }) => (
  <span className={clsx('inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border', variants[variant], className)}>
    {children}
  </span>
);

Badge.propTypes = {
  variant: PropTypes.oneOf(Object.keys(variants)),
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default Badge;
