import { useState, useCallback } from 'react';
import adminService from '../services/admin.service';

export function useAdmin() {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userPagination, setUserPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [taskPagination, setTaskPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchUsers = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminService.getUsers(params);
      const data = response.data || response;
      const userList = data.users || data.results || data || [];
      setUsers(Array.isArray(userList) ? userList : []);

      if (data.pagination) {
        setUserPagination(data.pagination);
      } else {
        setUserPagination({
          page: data.page || params.page || 1,
          limit: data.limit || params.limit || 10,
          total: data.total || data.totalResults || userList.length,
          totalPages: data.totalPages || Math.ceil((data.total || userList.length) / (data.limit || 10)),
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminService.getAllTasks(params);
      const data = response.data || response;
      const taskList = data.tasks || data.results || data || [];
      setTasks(Array.isArray(taskList) ? taskList : []);

      if (data.pagination) {
        setTaskPagination(data.pagination);
      } else {
        setTaskPagination({
          page: data.page || params.page || 1,
          limit: data.limit || params.limit || 10,
          total: data.total || data.totalResults || taskList.length,
          totalPages: data.totalPages || Math.ceil((data.total || taskList.length) / (data.limit || 10)),
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = useCallback(async (id) => {
    const response = await adminService.deleteUser(id);
    return response;
  }, []);

  const deleteTask = useCallback(async (id) => {
    const response = await adminService.deleteTask(id);
    return response;
  }, []);

  return {
    users,
    tasks,
    loading,
    error,
    userPagination,
    taskPagination,
    fetchUsers,
    fetchAllTasks,
    deleteUser,
    deleteTask,
  };
}

export default useAdmin;
