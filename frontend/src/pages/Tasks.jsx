import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus,
  HiOutlineSquares2X2,
  HiOutlineQueueList,
  HiOutlineTableCells,
} from 'react-icons/hi2';
import TaskList from '../components/tasks/TaskList';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskForm from '../components/tasks/TaskForm';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskTableView from '../components/tasks/TaskTableView';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Button from '../components/ui/Button';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import taskService from '../services/task.service';

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewLayout, setViewLayout] = useState(localStorage.getItem('task_layout') || 'board'); // Default to Board
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, pages: 0 });
  const [filters, setFilters] = useState({
    search: initialSearch,
    status: '',
    priority: '',
    sort: 'createdAt',
    order: 'desc',
  });

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: viewLayout === 'board' ? 100 : pagination.limit, // Kanban shows all tasks for active tracking
        ...Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v !== '')
        ),
      };
      const res = await taskService.getTasks(params);
      const taskList = Array.isArray(res?.data) ? res.data : [];
      const meta = res?.meta || {};
      
      setTasks(taskList);
      setPagination((prev) => ({
        ...prev,
        page: meta.page || prev.page,
        total: meta.total || 0,
        pages: meta.pages || 0,
      }));
    } catch {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters, viewLayout]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      sort: 'createdAt',
      order: 'desc',
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handleLayoutChange = (layout) => {
    setViewLayout(layout);
    localStorage.setItem('task_layout', layout);
    setPagination((prev) => ({ ...prev, page: 1 })); // reset page
  };

  const handleCreate = async (data) => {
    setSubmitting(true);
    try {
      await taskService.createTask(data);
      toast.success('Task created successfully!');
      setShowCreateModal(false);
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleUpdate = async (data) => {
    setSubmitting(true);
    try {
      await taskService.updateTask(selectedTask._id, data);
      toast.success('Task updated successfully!');
      setShowEditModal(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const taskToUpdate = tasks.find((t) => (t._id || t.id) === taskId);
      if (!taskToUpdate) return;

      // Optimistic update
      setTasks((prev) =>
        prev.map((t) => ((t._id || t.id) === taskId ? { ...t, status: newStatus } : t))
      );

      await taskService.updateTask(taskId, { ...taskToUpdate, status: newStatus });
      toast.success(`Task status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to change task status');
      fetchTasks(); // rollback
    }
  };

  const handleDeleteClick = (task) => {
    setSelectedTask(task);
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await taskService.deleteTask(selectedTask._id);
      toast.success('Task deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete task');
    } finally {
      setSubmitting(false);
    }
  };

  // Completion percentage
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const totalCount = tasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Workspace</h1>
          <p className="text-xs sm:text-sm text-dark-400 mt-1 font-light">Create, track, and optimize your tasks</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Layout Toggles */}
          <div className="flex items-center bg-dark-900 border border-dark-800 p-1 rounded-xl">
            <button
              onClick={() => handleLayoutChange('board')}
              className={`p-2 rounded-lg transition-all ${
                viewLayout === 'board' ? 'bg-primary-500/10 text-primary-400 font-bold' : 'text-dark-500 hover:text-dark-300'
              }`}
              title="Kanban Board"
            >
              <HiOutlineSquares2X2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleLayoutChange('card')}
              className={`p-2 rounded-lg transition-all ${
                viewLayout === 'card' ? 'bg-primary-500/10 text-primary-400 font-bold' : 'text-dark-500 hover:text-dark-300'
              }`}
              title="Grid Cards"
            >
              <HiOutlineQueueList className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleLayoutChange('table')}
              className={`p-2 rounded-lg transition-all ${
                viewLayout === 'table' ? 'bg-primary-500/10 text-primary-400 font-bold' : 'text-dark-500 hover:text-dark-300'
              }`}
              title="Table View"
            >
              <HiOutlineTableCells className="w-5 h-5" />
            </button>
          </div>

          <Button
            variant="primary"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary-500/10"
          >
            <HiOutlinePlus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Progress tracking bar */}
      <div className="glass-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gradient-to-r from-dark-900/60 to-primary-950/10">
        <div className="flex items-center gap-2 text-xs font-semibold text-dark-300">
          <span>Sprint Completion Progress</span>
          <span className="text-primary-400 font-bold">({completionRate}%)</span>
        </div>
        <div className="flex-1 max-w-md">
          <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-indigo-400 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
        <span className="text-[10px] text-dark-500 font-light hidden sm:inline">
          {completedCount} of {totalCount} tasks resolved
        </span>
      </div>

      {/* Filter panel */}
      <TaskFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {/* Core Workspace Layout Panel */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Spinner size="lg" />
        </div>
      ) : viewLayout === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : viewLayout === 'table' ? (
        <TaskTableView
          tasks={tasks}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : (
        <div className="space-y-6">
          <TaskList
            tasks={tasks}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
          {pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Task"
        size="lg"
      >
        <TaskForm onSubmit={handleCreate} loading={submitting} />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTask(null);
        }}
        title="Edit Task"
        size="lg"
      >
        <TaskForm
          onSubmit={handleUpdate}
          loading={submitting}
          initialData={selectedTask}
          isEdit
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedTask(null);
        }}
        onConfirm={handleDelete}
        loading={submitting}
        title="Delete Task"
        message={`Are you sure you want to delete "${selectedTask?.title}"? This action cannot be undone.`}
        variant="danger"
      />

      {/* Floating Action Button (Mobile) */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-6 right-6 sm:hidden w-14 h-14 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full shadow-lg shadow-primary-500/25 flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all z-40"
        aria-label="Create new task"
      >
        <HiOutlinePlus className="w-7 h-7" />
      </button>
    </div>
  );
}
