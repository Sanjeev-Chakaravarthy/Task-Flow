import api from './api';

const adminService = {
  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  async getUserById(id) {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  async getAllTasks(params = {}) {
    const response = await api.get('/admin/tasks', { params });
    return response.data;
  },

  async deleteTask(id) {
    const response = await api.delete(`/admin/tasks/${id}`);
    return response.data;
  },

  async getStats() {
    const response = await api.get('/admin/stats');
    return response.data;
  },
};

export default adminService;
