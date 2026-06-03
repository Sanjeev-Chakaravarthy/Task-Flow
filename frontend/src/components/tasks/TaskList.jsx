import TaskCard from './TaskCard';
import { HiOutlineClipboardDocumentList } from 'react-icons/hi2';

function TaskSkeleton() {
  return (
    <div className="glass-card p-5 space-y-3 animate-pulse">
      <div className="flex justify-between">
        <div className="h-4 bg-dark-700 rounded w-3/4" />
        <div className="h-4 bg-dark-700 rounded w-8" />
      </div>
      <div className="h-3 bg-dark-700 rounded w-full" />
      <div className="h-3 bg-dark-700 rounded w-2/3" />
      <div className="flex gap-2">
        <div className="h-6 bg-dark-700 rounded-full w-20" />
        <div className="h-6 bg-dark-700 rounded-full w-16" />
      </div>
      <div className="h-3 bg-dark-700 rounded w-1/3 mt-2" />
    </div>
  );
}

export default function TaskList({ tasks, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <TaskSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-dark-800/50 flex items-center justify-center mb-4">
          <HiOutlineClipboardDocumentList className="w-10 h-10 text-dark-600" />
        </div>
        <h3 className="text-lg font-semibold text-dark-300 mb-1">No tasks found</h3>
        <p className="text-sm text-dark-500 max-w-sm">
          Create your first task to get started, or adjust your filters to see more results.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {tasks.map((task) => (
        <TaskCard
          key={task._id || task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
