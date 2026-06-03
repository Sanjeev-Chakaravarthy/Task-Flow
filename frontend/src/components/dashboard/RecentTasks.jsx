import { Link } from 'react-router-dom';
import { StatusBadge } from '../ui/Badge';
import { formatDate } from '../../utils/helpers';
import { HiOutlineArrowRight, HiOutlineClipboardDocumentList } from 'react-icons/hi2';

export default function RecentTasks({ tasks = [] }) {
  if (tasks.length === 0) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-dark-100">Recent Tasks</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <HiOutlineClipboardDocumentList className="w-8 h-8 text-dark-600 mb-2" />
          <p className="text-sm text-dark-500">No tasks yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-dark-100">Recent Tasks</h3>
        <Link
          to="/tasks"
          className="flex items-center gap-1 text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors"
        >
          View All
          <HiOutlineArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-1">
        {tasks.map((task) => (
          <div
            key={task._id || task.id}
            className="flex items-center justify-between gap-4 px-3 py-2.5 rounded-lg hover:bg-dark-800/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-dark-200 truncate">
                {task.title}
              </p>
              <p className="text-xs text-dark-500 mt-0.5">
                {formatDate(task.createdAt)}
              </p>
            </div>
            <StatusBadge status={task.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
