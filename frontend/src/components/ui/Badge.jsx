import { STATUS_COLORS, PRIORITY_COLORS } from '../../utils/constants';
import { classNames } from '../../utils/helpers';

export function StatusBadge({ status }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const labelMap = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    completed: 'Completed',
  };

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        colors.bg,
        colors.text,
        colors.border,
        'border'
      )}
    >
      <span className={classNames('w-1.5 h-1.5 rounded-full', colors.dot)} />
      {labelMap[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.low;
  const labelMap = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };

  return (
    <span
      className={classNames(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        colors.bg,
        colors.text,
        colors.border
      )}
    >
      {labelMap[priority] || priority}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === 'admin';
  return (
    <span
      className={classNames(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        isAdmin
          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
          : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
      )}
    >
      {isAdmin ? 'Admin' : 'User'}
    </span>
  );
}

/**
 * Unified Badge component — delegates to StatusBadge or PriorityBadge
 * based on the `type` prop.
 */
export default function Badge({ type, value }) {
  if (type === 'status') return <StatusBadge status={value} />;
  if (type === 'priority') return <PriorityBadge priority={value} />;
  if (type === 'role') return <RoleBadge role={value} />;
  return null;
}

