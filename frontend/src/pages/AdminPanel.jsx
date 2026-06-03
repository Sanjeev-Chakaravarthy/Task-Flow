import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  HiOutlineUsers,
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
  HiOutlineChartBarSquare,
} from 'react-icons/hi2';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import StatCard from '../components/dashboard/StatCard';
import Badge, { RoleBadge } from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';
import adminService from '../services/admin.service';
import { formatDate } from '../utils/helpers';

const COLORS = ['#fbbf24', '#3b82f6', '#10b981'];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('stats'); // Default to global analytics
  const [users, setUsers] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTasks: 0,
    taskDistribution: { pending: 0, inProgress: 0, completed: 0 },
    taskPriority: { low: 0, medium: 0, high: 0 },
    userGrowth: [],
  });

  const [userPagination, setUserPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [taskPagination, setTaskPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async (page = 1) => {
    try {
      const res = await adminService.getUsers({ page, limit: 10 });
      setUsers(Array.isArray(res?.data) ? res.data : []);
      setUserPagination((prev) => ({ ...prev, ...(res?.meta || {}) }));
    } catch {
      toast.error('Failed to fetch users');
    }
  };

  const fetchAllTasks = async (page = 1) => {
    try {
      const res = await adminService.getAllTasks({ page, limit: 10 });
      setAllTasks(Array.isArray(res?.data) ? res.data : []);
      setTaskPagination((prev) => ({ ...prev, ...(res?.meta || {}) }));
    } catch {
      toast.error('Failed to fetch tasks');
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await adminService.getStats();
      if (res?.data) {
        setAdminStats(res.data);
      }
    } catch {
      toast.error('Failed to load global metrics');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.allSettled([fetchUsers(), fetchAllTasks(), fetchAdminStats()]);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleDeleteUser = (user) => {
    setDeleteTarget(user);
    setDeleteType('user');
    setShowDeleteDialog(true);
  };

  const handleDeleteTask = (task) => {
    setDeleteTarget(task);
    setDeleteType('task');
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    setSubmitting(true);
    try {
      if (deleteType === 'user') {
        await adminService.deleteUser(deleteTarget._id);
        toast.success('User deleted successfully');
        fetchUsers(userPagination.page);
        fetchAdminStats(); // refresh counts
      } else {
        await adminService.deleteTask(deleteTarget._id);
        toast.success('Task deleted successfully');
        fetchAllTasks(taskPagination.page);
        fetchAdminStats(); // refresh counts
      }
      setShowDeleteDialog(false);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: 'stats', label: 'Overview', icon: <HiOutlineChartBarSquare className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <HiOutlineUsers className="w-4 h-4" /> },
    { id: 'tasks', label: 'All Tasks', icon: <HiOutlineClipboardDocumentList className="w-4 h-4" /> },
  ];

  // Task distribution data
  const distData = [
    { name: 'Pending', count: adminStats.taskDistribution.pending },
    { name: 'In Progress', count: adminStats.taskDistribution.inProgress },
    { name: 'Completed', count: adminStats.taskDistribution.completed },
  ];

  const finalGrowthData = adminStats.userGrowth || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Admin Console</h1>
        <p className="text-xs sm:text-sm text-dark-400 mt-1 font-light">Global tenant workspace telemetry and records</p>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          icon={<HiOutlineUsers className="w-5 h-5" />}
          label="Total Registered Users"
          value={adminStats.totalUsers}
          color="indigo"
          loading={loading}
        />
        <StatCard
          icon={<HiOutlineCheckCircle className="w-5 h-5" />}
          label="Weekly Active Users"
          value={adminStats.activeUsers}
          color="emerald"
          loading={loading}
        />
        <StatCard
          icon={<HiOutlineClipboardDocumentList className="w-5 h-5" />}
          label="Total Global Tasks"
          value={adminStats.totalTasks}
          color="blue"
          loading={loading}
        />
      </div>

      {/* Workspace Area Tabs */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden">
        <div className="flex border-b border-dark-850 bg-dark-950/20">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-xs sm:text-sm font-semibold transition-all relative ${
                activeTab === tab.id ? 'text-primary-400' : 'text-dark-400 hover:text-dark-300'
              }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-purple-500" />
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* OVERVIEW STATS TAB */}
          {activeTab === 'stats' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* User Growth */}
              <div className="glass-card p-5 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">User Growth</h3>
                  <p className="text-xs text-dark-400 mt-0.5 font-light">New accounts created in the last 30 days</p>
                </div>
                <div className="h-56 w-full">
                  {loading ? (
                    <div className="h-full w-full bg-dark-950/40 rounded-xl border border-dark-800/60 flex items-center justify-center animate-pulse">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                        <span className="text-xs text-dark-400 font-light">Loading telemetry...</span>
                      </div>
                    </div>
                  ) : finalGrowthData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={finalGrowthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="growthGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#fff',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="users"
                          stroke="#10b981"
                          strokeWidth={2}
                          fill="url(#growthGlow)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4 border border-dashed border-dark-800 rounded-2xl">
                      <span className="text-xl">📈</span>
                      <p className="text-xs text-dark-500 font-light mt-1.5">No user registration growth data found for the past 30 days.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Task Distribution */}
              <div className="glass-card p-5 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Task Allocation</h3>
                  <p className="text-xs text-dark-400 mt-0.5 font-light">Distribution across stages</p>
                </div>
                <div className="h-56 w-full">
                  {loading ? (
                    <div className="h-full w-full bg-dark-950/40 rounded-xl border border-dark-800/60 flex items-center justify-center animate-pulse">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                        <span className="text-xs text-dark-400 font-light">Loading distribution...</span>
                      </div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={distData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#fff',
                          }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {distData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* USER MANAGEMENT TAB */}
          {activeTab === 'users' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase tracking-wider">
                      <th className="pb-3 px-4">Name</th>
                      <th className="pb-3 px-4">Email Address</th>
                      <th className="pb-3 px-4">Role</th>
                      <th className="pb-3 px-4 hidden sm:table-cell">Joined</th>
                      <th className="pb-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-800/50">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={`user-skeleton-${i}`} className="animate-pulse">
                          <td className="py-4 px-4">
                            <div className="h-4 bg-dark-850 rounded w-2/3" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-4 bg-dark-850 rounded w-3/4" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-6 bg-dark-850 rounded w-16" />
                          </td>
                          <td className="py-4 px-4 hidden sm:table-cell">
                            <div className="h-4 bg-dark-850 rounded w-24" />
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="h-8 bg-dark-850 rounded w-24 ml-auto" />
                          </td>
                        </tr>
                      ))
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-dark-500 italic">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u._id} className="hover:bg-dark-800/10 transition-colors text-sm">
                          <td className="py-4 px-4 font-bold text-white">{u.name}</td>
                          <td className="py-4 px-4 text-dark-400">{u.email}</td>
                          <td className="py-4 px-4">
                            <RoleBadge role={u.role} />
                          </td>
                          <td className="py-4 px-4 hidden sm:table-cell text-dark-400">
                            {formatDate(u.createdAt)}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors bg-rose-500/5 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20"
                            >
                              Revoke User
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {userPagination.pages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={userPagination.page}
                    totalPages={userPagination.pages}
                    onPageChange={(page) => {
                      setUserPagination((prev) => ({ ...prev, page }));
                      fetchUsers(page);
                    }}
                  />
                </div>
              )}
            </>
          )}

          {/* TASK OVERLORD TAB */}
          {activeTab === 'tasks' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase tracking-wider">
                      <th className="pb-3 px-4">Title</th>
                      <th className="pb-3 px-4">Status</th>
                      <th className="pb-3 px-4">Priority</th>
                      <th className="pb-3 px-4 hidden sm:table-cell">Created</th>
                      <th className="pb-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-800/50">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={`task-skeleton-${i}`} className="animate-pulse">
                          <td className="py-4 px-4">
                            <div className="h-4 bg-dark-850 rounded w-2/3" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-6 bg-dark-850 rounded w-16" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-6 bg-dark-850 rounded w-16" />
                          </td>
                          <td className="py-4 px-4 hidden sm:table-cell">
                            <div className="h-4 bg-dark-850 rounded w-24" />
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="h-8 bg-dark-850 rounded w-24 ml-auto" />
                          </td>
                        </tr>
                      ))
                    ) : allTasks.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-dark-500 italic">
                          No tasks found
                        </td>
                      </tr>
                    ) : (
                      allTasks.map((task) => (
                        <tr key={task._id} className="hover:bg-dark-800/10 transition-colors text-sm">
                          <td className="py-4 px-4 font-bold text-white">{task.title}</td>
                          <td className="py-4 px-4">
                            <Badge type="status" value={task.status} />
                          </td>
                          <td className="py-4 px-4">
                            <Badge type="priority" value={task.priority} />
                          </td>
                          <td className="py-4 px-4 hidden sm:table-cell text-dark-400">
                            {formatDate(task.createdAt)}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => handleDeleteTask(task)}
                              className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors bg-rose-500/5 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20"
                            >
                              Delete Task
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {taskPagination.pages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={taskPagination.page}
                    totalPages={taskPagination.pages}
                    onPageChange={(page) => {
                      setTaskPagination((prev) => ({ ...prev, page }));
                      fetchAllTasks(page);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        loading={submitting}
        title={`Delete ${deleteType === 'user' ? 'User Account' : 'Task'}`}
        message={`Are you sure you want to delete ${
          deleteType === 'user' ? `user "${deleteTarget?.name}"` : `task "${deleteTarget?.title}"`
        }? This action cannot be undone.`}
        variant="danger"
      />
    </div>
  );
}
