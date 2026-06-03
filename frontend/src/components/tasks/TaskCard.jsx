import {
  HiOutlineCalendarDays,
  HiOutlinePencilSquare,
  HiOutlineTrash,
} from 'react-icons/hi2';
import { StatusBadge, PriorityBadge } from '../ui/Badge';
import { formatDate, truncateText, isOverdue, classNames } from '../../utils/helpers';

export default function TaskCard({ task, onEdit, onDelete }) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className={classNames(
        'group glass-card p-5 flex flex-col gap-3 transition-all duration-300 hover:bg-dark-800/70 hover:border-dark-600/50 hover:shadow-lg hover:shadow-primary-500/5 hover:-translate-y-0.5',
        overdue && 'border-rose-500/30 hover:border-rose-500/50'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-dark-100 line-clamp-2 leading-relaxed flex-1">
          {task.title}
        </h3>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-dark-400 hover:text-primary-400 hover:bg-primary-500/10 transition-colors"
            title="Edit task"
          >
            <HiOutlinePencilSquare className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1.5 rounded-lg text-dark-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete task"
          >
            <HiOutlineTrash className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-dark-400 leading-relaxed line-clamp-2">
          {truncateText(task.description, 120)}
        </p>
      )}

      {/* Badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Due date */}
      {task.dueDate && (
        <div
          className={classNames(
            'flex items-center gap-1.5 text-xs mt-auto pt-2 border-t border-dark-700/50',
            overdue ? 'text-rose-400' : 'text-dark-500'
          )}
        >
          <HiOutlineCalendarDays className="w-3.5 h-3.5" />
          <span>
            {overdue ? 'Overdue · ' : ''}
            {formatDate(task.dueDate)}
          </span>
        </div>
      )}
    </div>
  );
}
