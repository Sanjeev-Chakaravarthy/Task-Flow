import { DndContext, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StatusBadge, PriorityBadge } from '../ui/Badge';
import { formatDate, truncateText, isOverdue } from '../../utils/helpers';
import { HiOutlineCalendarDays, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';

// ─── Draggable Kanban Card Item ───
function KanbanCard({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id || task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    cursor: 'grab',
  };

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`glass-card p-4 space-y-3 border-l-2 hover:border-primary-500/50 hover:bg-dark-800/40 select-none ${
        overdue ? 'border-l-rose-500' : 
        task.priority === 'high' ? 'border-l-rose-500/60' :
        task.priority === 'medium' ? 'border-l-blue-500/60' : 'border-l-dark-600'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-xs font-bold text-white line-clamp-2 leading-relaxed">
          {task.title}
        </h4>
        
        {/* Buttons (intercept click to stop drag behavior) */}
        <div 
          className="flex items-center gap-1 flex-shrink-0"
          onPointerDown={(e) => e.stopPropagation()} 
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => onEdit(task)}
            className="p-1 rounded text-dark-500 hover:text-primary-400 hover:bg-primary-500/10 transition-colors"
            title="Edit task"
          >
            <HiOutlinePencilSquare className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1 rounded text-dark-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete task"
          >
            <HiOutlineTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-[11px] text-dark-400 leading-relaxed line-clamp-2">
          {truncateText(task.description, 80)}
        </p>
      )}

      {/* Badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <PriorityBadge priority={task.priority} />
        {overdue && (
          <span className="text-[9px] font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-full uppercase">
            Overdue
          </span>
        )}
      </div>

      {/* Due date */}
      {task.dueDate && (
        <div className={`flex items-center gap-1 text-[10px] pt-2 border-t border-dark-800/40 ${overdue ? 'text-rose-400' : 'text-dark-500'}`}>
          <HiOutlineCalendarDays className="w-3 h-3" />
          <span>{formatDate(task.dueDate)}</span>
        </div>
      )}
    </div>
  );
}

// ─── Droppable Column Area ───
function KanbanColumn({ id, title, count, tasks, onEdit, onDelete, colorClass }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col w-full bg-dark-950/40 border border-dark-800/40 rounded-2xl p-4 min-h-[450px] transition-colors ${
        isOver ? 'bg-dark-900/40 border-primary-500/25 shadow-lg shadow-primary-500/5' : ''
      }`}
    >
      {/* Column Title */}
      <div className="flex items-center justify-between pb-3 border-b border-dark-800/40 mb-4 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${colorClass}`} />
          <h3 className="text-sm font-extrabold text-white">{title}</h3>
        </div>
        <span className="text-[11px] font-bold text-dark-500 bg-dark-900/60 px-2 py-0.5 rounded-full">
          {count}
        </span>
      </div>

      {/* Column Tasks */}
      <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[500px] scrollbar-none pr-1">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <KanbanCard
              key={task._id || task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-dark-850 rounded-xl my-2">
            <span className="text-lg">🫙</span>
            <span className="text-[10px] text-dark-500 font-light mt-1.5">No tasks in list</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Kanban Board ───
export default function KanbanBoard({ tasks, onStatusChange, onEdit, onDelete }) {
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id;
    const targetStatus = over.id; // pending, in-progress, completed

    // Find dragging task
    const task = tasks.find((t) => (t._id || t.id) === taskId);
    if (task && task.status !== targetStatus) {
      onStatusChange(taskId, targetStatus);
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <KanbanColumn
          id="pending"
          title="Pending"
          count={pendingTasks.length}
          tasks={pendingTasks}
          onEdit={onEdit}
          onDelete={onDelete}
          colorClass="bg-amber-400"
        />
        <KanbanColumn
          id="in-progress"
          title="In Progress"
          count={inProgressTasks.length}
          tasks={inProgressTasks}
          onEdit={onEdit}
          onDelete={onDelete}
          colorClass="bg-blue-500"
        />
        <KanbanColumn
          id="completed"
          title="Completed"
          count={completedTasks.length}
          tasks={completedTasks}
          onEdit={onEdit}
          onDelete={onDelete}
          colorClass="bg-emerald-500"
        />
      </div>
    </DndContext>
  );
}
