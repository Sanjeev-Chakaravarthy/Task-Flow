import { useState, useCallback } from 'react';
import taskService from '../services/task.service';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await taskService.getTasks(params);
      const data = response.data || response;

      const taskList = data.tasks || data.results || data || [];
      setTasks(Array.isArray(taskList) ? taskList : []);

      if (data.pagination) {
        setPagination(data.pagination);
      } else {
        setPagination({
          page: data.page || params.page || 1,
          limit: data.limit || params.limit || 10,
          total: data.total || data.totalResults || taskList.length,
          totalPages: data.totalPages || Math.ceil((data.total || taskList.length) / (data.limit || 10)),
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data) => {
    const response = await taskService.createTask(data);
    return response;
  }, []);

  const updateTask = useCallback(async (id, data) => {
    const response = await taskService.updateTask(id, data);
    return response;
  }, []);

  const deleteTask = useCallback(async (id) => {
    const response = await taskService.deleteTask(id);
    return response;
  }, []);

  return {
    tasks,
    loading,
    error,
    pagination,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}

export default useTasks;
