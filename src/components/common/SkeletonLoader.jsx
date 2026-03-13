import PropTypes from 'prop-types';
import { clsx } from 'clsx';

const Skeleton = ({ className }) => (
  <div
    className={clsx(
      'animate-pulse bg-gradient-to-r from-surface-3 via-surface-4 to-surface-3 bg-[length:200%_100%] animate-shimmer rounded-lg',
      className
    )}
  />
);

Skeleton.propTypes = { className: PropTypes.string };

export const CardSkeleton = () => (
  <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-5 space-y-3">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="h-3 w-2/3" />
  </div>
);

export const TableRowSkeleton = () => (
  <div className="flex gap-4 py-3 px-4 border-b border-slate-700/50">
    <Skeleton className="h-4 flex-1" />
    <Skeleton className="h-4 w-20" />
    <Skeleton className="h-4 w-16" />
    <Skeleton className="h-4 w-12" />
  </div>
);

export default Skeleton;
