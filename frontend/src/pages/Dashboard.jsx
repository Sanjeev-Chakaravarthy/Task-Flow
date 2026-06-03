import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlineCog6Tooth,
} from 'react-icons/hi2';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { getGreeting, getInitials } from '../utils/helpers';
import taskService from '../services/task.service';
import authService from '../services/auth.service';

const PIE_COLORS = ['#fbbf24', '#3b82f6', '#10b981']; // Pending, In Progress, Completed

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  // Dashboard states
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    completionPercentage: 0,
    productivityScore: 0,
  });
  const [activity, setActivity] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [weeklyData, setWeeklyData] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    try {
      // Fetch tasks and activity logs concurrently to optimize loading speed
      const [tasksRes, activityRes] = await Promise.all([
        taskService.getTasks({ limit: 100, page: 1 }),
        authService.getActivity(),
      ]);
      const tasks = Array.isArray(tasksRes?.data) ? tasksRes.data : [];
      const logs = Array.isArray(activityRes?.data) ? activityRes.data : [];
      setActivity(logs.slice(0, 5));

      // 3. Compute stats
      const total = tasks.length;
      const pending = tasks.filter((t) => t.status === 'pending').length;
      const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
      const completed = tasks.filter((t) => t.status === 'completed').length;
      
      const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      // Calculate smart productivity score
      let highPriorityBonus = tasks.filter(t => t.status === 'completed' && t.priority === 'high').length * 10;
      let overdueDeduction = tasks.filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()).length * 15;
      let rawScore = completionPercentage + highPriorityBonus - overdueDeduction;
      let productivityScore = Math.max(0, Math.min(100, total > 0 ? Math.round(rawScore) : 80)); // Fallback to 80 for fresh accounts

      setStats({
        total,
        pending,
        inProgress,
        completed,
        completionPercentage,
        productivityScore,
      });

      // 4. Generate weekly productivity chart (Completed tasks by day for past 7 days)
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const chartMap = {};
      
      // Seed chart with past 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = days[d.getDay()];
        chartMap[dayName] = 0;
      }

      // Aggregate completed tasks
      tasks.forEach((t) => {
        if (t.status === 'completed' && t.updatedAt) {
          const date = new Date(t.updatedAt);
          const dayName = days[date.getDay()];
          if (dayName in chartMap) {
            chartMap[dayName]++;
          }
        }
      });

      const weeklyChartData = Object.entries(chartMap).map(([day, count]) => ({
        day,
        completed: count,
      }));

      setWeeklyData(weeklyChartData);

      // 5. Get upcoming deadlines (not completed, sorted by due date)
      const upcoming = tasks
        .filter((t) => t.status !== 'completed' && t.dueDate)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4);
      setUpcomingTasks(upcoming);

    } catch (err) {
      // Fallback to real 0 counts for past 7 days on error
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const fallbackData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        fallbackData.push({ day: days[d.getDay()], completed: 0 });
      }
      setWeeklyData(fallbackData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tasks?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'CREATE': return '📝';
      case 'UPDATE': return '🔄';
      case 'DELETE': return '🗑️';
      case 'LOGIN': return '🔑';
      case 'LOGOUT': return '🚪';
      default: return '⚡';
    }
  };

  const getActivityMessage = (log) => {
    const entity = log.entity ? log.entity.toLowerCase() : '';
    switch (log.action) {
      case 'CREATE':
        return `Created a new ${entity}`;
      case 'UPDATE':
        return `Updated a ${entity}`;
      case 'DELETE':
        return `Deleted a ${entity}`;
      case 'LOGIN':
        return 'Logged in to your account';
      case 'LOGOUT':
        return 'Logged out of your account';
      case 'REGISTER':
        return 'Created your account';
      default:
        return `${log.action.toLowerCase()} ${entity || 'operation'}`;
    }
  };



  // Pie chart data
  const pieData = [
    { name: 'Pending', value: stats.pending },
    { name: 'In Progress', value: stats.inProgress },
    { name: 'Completed', value: stats.completed },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header & Search Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Greetings */}
        <div className="flex items-center gap-3">
          <NavLink to="/profile">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-primary-500/20 hover:border-primary-500/50 transition-colors"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg hover:opacity-90 transition-opacity">
                {getInitials(user?.name)}
              </div>
            )}
          </NavLink>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'Guest'} 👋
            </h1>
            <p className="text-xs sm:text-sm text-dark-400 mt-1.5 font-light">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Search Bar & Quick Settings */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Quick search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-900/60 border border-dark-800 focus:border-primary-500/40 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-dark-500 focus:outline-none transition-all"
            />
            <HiOutlineMagnifyingGlass className="absolute left-3.5 top-3.5 text-dark-500 w-4 h-4" />
          </form>
          <Button
            variant="secondary"
            onClick={() => navigate('/profile')}
            className="p-3 bg-dark-900 border border-dark-800 hover:border-dark-700 rounded-xl"
            title="Go to settings"
          >
            <HiOutlineCog6Tooth className="w-5 h-5 text-dark-400" />
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/tasks')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg shadow-primary-500/10 font-semibold"
          >
            <HiOutlinePlus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
        <StatCard
          icon={<HiOutlineClipboardDocumentList className="w-5 h-5" />}
          label="Total Tasks"
          value={stats.total}
          color="indigo"
          className="lg:col-span-1"
          loading={loading}
        />
        <StatCard
          icon={<HiOutlineClock className="w-5 h-5" />}
          label="Pending"
          value={stats.pending}
          color="amber"
          className="lg:col-span-1"
          loading={loading}
        />
        <StatCard
          icon={<HiOutlineArrowPath className="w-5 h-5" />}
          label="In Progress"
          value={stats.inProgress}
          color="blue"
          className="lg:col-span-1"
          loading={loading}
        />
        <StatCard
          icon={<HiOutlineCheckCircle className="w-5 h-5" />}
          label="Completed"
          value={stats.completed}
          color="emerald"
          className="lg:col-span-1"
          loading={loading}
        />
        {/* Completion Gauge */}
        <div className="glass-card p-5 lg:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-dark-400 font-semibold">
            <span>Completion Rate</span>
            {!loading && <span className="text-emerald-400 font-bold">{stats.completionPercentage}%</span>}
          </div>
          {loading ? (
            <div className="mt-4 animate-pulse space-y-2">
              <div className="h-2 bg-dark-800 rounded-full w-full" />
              <div className="h-3 bg-dark-800 rounded w-1/2" />
            </div>
          ) : (
            <>
              <div className="mt-4">
                <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${stats.completionPercentage}%` }}
                  />
                </div>
              </div>
              <p className="text-[10px] text-dark-500 mt-2 font-light">Ratio of completed items</p>
            </>
          )}
        </div>
        {/* Productivity Score */}
        <div className="glass-card p-5 lg:col-span-1 flex flex-col justify-between bg-gradient-to-br from-dark-900/60 to-primary-950/20">
          <div className="flex items-center justify-between text-xs text-dark-400 font-semibold">
            <span>Productivity Score</span>
            {!loading && <span className="text-primary-400 font-bold">{stats.productivityScore}/100</span>}
          </div>
          {loading ? (
            <div className="mt-4 animate-pulse space-y-2">
              <div className="h-2 bg-dark-800 rounded-full w-full" />
              <div className="h-3 bg-dark-800 rounded w-1/2" />
            </div>
          ) : (
            <>
              <div className="mt-4">
                <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${stats.productivityScore}%` }}
                  />
                </div>
              </div>
              <p className="text-[10px] text-dark-500 mt-2 font-light">Calculated task efficiency</p>
            </>
          )}
        </div>
      </div>

      {/* Main Charts & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Productivity Area Chart */}
        <div className="glass-card p-6 lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white">Velocity Trend</h3>
            <p className="text-xs text-dark-400 mt-0.5 font-light">Tasks completed over past 7 days</p>
          </div>
          {loading ? (
            <div className="h-64 w-full flex items-center justify-center bg-dark-950/20 border border-dark-850 rounded-2xl animate-pulse">
              <Spinner size="md" />
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="completedGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="day" stroke="#475569" fontSize={11} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#completedGlow)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Task Status Pie Chart */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Status Breakdown</h3>
            <p className="text-xs text-dark-400 mt-0.5 font-light">Task allocation percentage</p>
          </div>
          <div className="h-48 w-full relative flex items-center justify-center">
            {loading ? (
              <div className="animate-pulse bg-dark-950/20 rounded-full w-28 h-28 flex items-center justify-center border border-dark-850">
                <Spinner size="sm" />
              </div>
            ) : pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={75}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.name === 'Pending' ? PIE_COLORS[0] :
                            entry.name === 'In Progress' ? PIE_COLORS[1] : PIE_COLORS[2]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center rate */}
                <div className="absolute text-center">
                  <span className="text-xs text-dark-400 font-medium">Completed</span>
                  <div className="text-lg font-black text-white">{stats.completionPercentage}%</div>
                </div>
              </>
            ) : (
              <div className="text-center p-4">
                <span className="text-2xl">📊</span>
                <p className="text-xs text-dark-500 font-light mt-2">No task metrics available.<br/>Create a task to build charts.</p>
              </div>
            )}
          </div>
          {/* Status Indicators */}
          <div className="flex items-center justify-around text-xs border-t border-dark-800/60 pt-4 mt-2">
            <span className="flex items-center gap-1.5 text-dark-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Pending ({stats.pending})
            </span>
            <span className="flex items-center gap-1.5 text-dark-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              Progress ({stats.inProgress})
            </span>
            <span className="flex items-center gap-1.5 text-dark-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Done ({stats.completed})
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Activity Timeline & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Timeline Feed */}
        <div className="glass-card p-6 lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white">Recent Activity</h3>
            <p className="text-xs text-dark-400 mt-0.5 font-light">Timeline of your workspace actions</p>
          </div>

          <div className="relative border-l border-dark-800 ml-3 pl-6 space-y-6 py-2">
            {loading ? (
              <div className="space-y-5 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex gap-4 items-center relative">
                    <span className="absolute -left-[35px] w-6 h-6 rounded-full bg-dark-900 border border-dark-800" />
                    <div className="space-y-2 flex-1">
                      <div className="h-3 bg-dark-800 rounded w-1/3" />
                      <div className="h-2 bg-dark-800 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity.length > 0 ? (
              activity.map((log) => (
                <div key={log._id} className="relative group">
                  {/* Timeline icon dot */}
                  <span className="absolute -left-[35px] top-0.5 w-6 h-6 rounded-full bg-dark-900 border border-dark-800 flex items-center justify-center text-xs group-hover:border-primary-500/40 transition-colors">
                    {getActionIcon(log.action)}
                  </span>
                  <div>
                    <span className="text-xs text-dark-400 float-right font-light">
                      {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      {getActivityMessage(log)}
                    </h4>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-dark-500 italic">No recent activity logs found. Create tasks to start logging events.</p>
            )}
          </div>
        </div>

        {/* Upcoming Deadlines Panel */}
        <div className="glass-card p-6 flex flex-col justify-between h-full">
          <div>
            <h3 className="text-base font-bold text-white">Upcoming Deadlines</h3>
            <p className="text-xs text-dark-400 mt-0.5 font-light">Action items requiring immediate attention</p>
          </div>
          
          <div className="mt-5 space-y-3 flex-1">
            {loading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2].map((n) => (
                  <div key={n} className="flex gap-4 items-center p-3 bg-dark-950/40 border border-dark-850 rounded-xl">
                    <div className="space-y-2 flex-1">
                      <div className="h-3 bg-dark-800 rounded w-2/3" />
                      <div className="h-2 bg-dark-800 rounded w-1/3" />
                    </div>
                    <div className="w-6 h-6 rounded-lg bg-dark-800 flex-shrink-0" />
                  </div>
                ))}
              </div>
            ) : upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
                return (
                  <div key={task._id || task.id} className="flex items-center justify-between p-3 bg-dark-950/40 border border-dark-850 hover:border-dark-700/50 rounded-xl transition-all">
                    <div className="flex-1 min-w-0 pr-3">
                      <h4 className="text-xs font-bold text-white truncate">{task.title}</h4>
                      <p className={`text-[10px] mt-1.5 font-semibold ${isOverdue ? 'text-rose-400' : 'text-dark-500'}`}>
                        {isOverdue ? '⚠️ Overdue · ' : '📅 Due · '}
                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    
                    <button
                      onClick={async () => {
                        try {
                          await taskService.updateTask(task._id || task.id, { ...task, status: 'completed' });
                          toast.success('Task marked as completed!');
                          fetchDashboardData();
                        } catch {
                          toast.error('Failed to complete task');
                        }
                      }}
                      className="flex-shrink-0 p-1.5 rounded-lg text-dark-500 hover:text-emerald-400 hover:bg-emerald-500/10 border border-dark-800 hover:border-emerald-500/20 transition-all active:scale-90"
                      title="Mark as completed"
                    >
                      <HiOutlineCheckCircle className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <span className="text-2xl">🎉</span>
                <p className="text-xs text-dark-500 font-light mt-2">All clear!<br/>No upcoming deadlines pending.</p>
              </div>
            )}
          </div>
          
          <p className="text-[10px] text-dark-500 text-center font-light mt-4 pt-4 border-t border-dark-800/60">
            Tasks sorted by closest due date
          </p>
        </div>
      </div>
    </div>
  );
}

// NavLink replacement wrapper
function NavLink({ to, children, className }) {
  const navigate = useNavigate();
  return (
    <span onClick={() => navigate(to)} className={`${className} cursor-pointer`}>
      {children}
    </span>
  );
}
