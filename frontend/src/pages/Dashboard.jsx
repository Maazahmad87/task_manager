import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import TaskBoard from '../components/TaskBoard';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks/dashboard');
      setTasks(res.data);
    } catch (err) {
      toast.error('Failed to load tasks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    const loadingToast = toast.loading('Updating task status...');
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      toast.success('Task status updated', { id: loadingToast });
      fetchTasks(); // Refresh tasks to get updated ML prediction and frequency
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update task status', { id: loadingToast });
    }
  };

  if (loading) return <div className="loading-spinner">Loading tasks...</div>;

  return (
    <div className="dashboard-page animate-fade-in">
      <h1 style={{ marginBottom: '1rem' }}>Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Overview of all pending and overdue tasks.
      </p>
      
      <TaskBoard tasks={tasks} onStatusChange={handleStatusChange} />
    </div>
  );
};

export default Dashboard;
