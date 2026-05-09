import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import TaskBoard from '../components/TaskBoard';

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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks(); // Refresh tasks to get updated ML prediction and frequency
    } catch (err) {
      console.error(err);
      alert('Failed to update task status');
    }
  };

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Overview of all pending and overdue tasks.
      </p>
      
      <TaskBoard tasks={tasks} onStatusChange={handleStatusChange} />
    </div>
  );
};

export default Dashboard;
