import { StatusBadge, PriorityBadge } from '../ui/Badge';
import { formatDate, truncateText, isOverdue } from '../../utils/helpers';
import { HiOutlineCalendarDays, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';

export default function TaskTableView({ tasks, onEdit, onDelete }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-dark-800 text-xs text-dark-400 font-bold uppercase tracking-wider bg-dark-900/40">
              <th className="px-6 py-4">Title / Task Name</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800/60">
            {tasks.length > 0 ? (
              tasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <tr
                    key={task._id || task.id}
                    className="hover:bg-dark-800/20 transition-colors text-sm"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <h4 className="font-bold text-white leading-snug">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-xs text-dark-500 font-light mt-1">
                            {truncateText(task.description, 80)}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {task.dueDate ? (
                        <div className={`flex items-center gap-1.5 text-xs ${overdue ? 'text-rose-400' : 'text-dark-400'}`}>
                          <HiOutlineCalendarDays className="w-3.5 h-3.5" />
                          <span>
                            {overdue ? 'Overdue · ' : ''}
                            {formatDate(task.dueDate)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-dark-600 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                      <div className="flex items-center justify-end gap-1.5">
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
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-10 text-dark-500 italic">
                  No tasks found. Create a new task to populate this table.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
