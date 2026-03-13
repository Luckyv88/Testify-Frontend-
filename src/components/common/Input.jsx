import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, className, ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-slate-300">{label}</label>
    )}
    <input
      ref={ref}
      className={clsx(
        'w-full px-4 py-2.5 bg-surface-3 border rounded-xl text-slate-100 placeholder-slate-500',
        'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
        'transition-colors duration-200',
        error ? 'border-error' : 'border-slate-600 hover:border-slate-500',
        className
      )}
      {...props}
    />
    {error && <p className="text-xs text-error">{error}</p>}
  </div>
));

Input.displayName = 'Input';
Input.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  className: PropTypes.string,
};

export default Input;
