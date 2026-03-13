import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import Spinner from './Spinner';

const variants = {
  primary: 'bg-brand-500 hover:bg-brand-600 text-white shadow-glow-brand/0 hover:shadow-glow-brand active:scale-[0.98]',
  secondary: 'bg-surface-4 hover:bg-surface-5 text-slate-200 border border-slate-700 hover:border-slate-500',
  ghost: 'text-slate-300 hover:text-white hover:bg-surface-4',
  danger: 'bg-error/20 hover:bg-error/30 text-error border border-error/40',
  success: 'bg-success/20 hover:bg-success/30 text-success border border-success/40',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
};

const Button = ({ variant = 'primary', size = 'md', loading, disabled, className, children, ...props }) => (
  <button
    disabled={disabled || loading}
    className={clsx(
      'inline-flex items-center justify-center gap-2 font-medium font-body transition-all duration-200',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
      variants[variant],
      sizes[size],
      className
    )}
    {...props}
  >
    {loading && <Spinner size="sm" />}
    {children}
  </button>
);

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost', 'danger', 'success']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default Button;
