import { useState, useEffect } from 'react';
import {
  HiOutlineUsers,
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';
import StatCard from '../dashboard/StatCard';
import adminService from '../../services/admin.service';
import taskService from '../../services/task.service';

export default function AdminStats() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, taskStats] = await Promise.all([
          adminService.getUsers({ limit: 1 }),
          taskService.getDashboardStats(),
        ]);

        const usersData = usersRes.data || usersRes;
        const totalUsers =
          usersData.pagination?.total ||
          usersData.total ||
          usersData.totalResults ||
          0;

        setStats({
          totalUsers,
          totalTasks: taskStats.total,
          completedTasks: taskStats.completed,
        });
      } catch {
        // Stats will show 0 on error
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <StatCard
        icon={HiOutlineUsers}
        label="Total Users"
        value={stats.totalUsers}
        color="purple"
      />
      <StatCard
        icon={HiOutlineClipboardDocumentList}
        label="Total Tasks"
        value={stats.totalTasks}
        color="blue"
      />
      <StatCard
        icon={HiOutlineCheckCircle}
        label="Completed"
        value={stats.completedTasks}
        color="emerald"
      />
    </div>
  );
}
