import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Users, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const Projects = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);

  // Form states
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', members: [] });

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [newTask, setNewTask] = useState({ title: '', description: '', assignee: '', dueDate: '' });

  useEffect(() => {
    fetchProjects();
    if (user.role === 'Admin') {
      fetchUsers();
    }
  }, [user.role]);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      toast.error('Failed to load projects');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setAllUsers(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load users');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Creating project...');
    try {
      await api.post('/projects', newProject);
      setShowProjectForm(false);
      setNewProject({ name: '', description: '', members: [] });
      fetchProjects();
      toast.success('Project created successfully', { id: loadingToast });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project', { id: loadingToast });
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Creating task...');
    try {
      await api.post('/tasks', { ...newTask, project: selectedProjectId });
      setShowTaskForm(false);
      setNewTask({ title: '', description: '', assignee: '', dueDate: '' });
      toast.success('Task created successfully', { id: loadingToast });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task', { id: loadingToast });
    }
  };

  if (loading) return <div>Loading projects...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
        <div>
          <h1>Projects</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your teams and projects.</p>
        </div>
        {user.role === 'Admin' && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => setShowTaskForm(!showTaskForm)}>
              <Plus size={18} /> New Task
            </button>
            <button className="btn btn-primary" onClick={() => setShowProjectForm(!showProjectForm)}>
              <Plus size={18} /> New Project
            </button>
          </div>
        )}
      </div>

      {showProjectForm && user.role === 'Admin' && (
        <div className="card">
          <h3>Create New Project</h3>
          <form onSubmit={handleCreateProject} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input type="text" className="form-control" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Members (Hold Ctrl/Cmd to select multiple)</label>
              <select multiple className="form-control" value={newProject.members} onChange={e => {
                const options = [...e.target.selectedOptions];
                const values = options.map(option => option.value);
                setNewProject({...newProject, members: values});
              }}>
                {allUsers.map(u => (
                  <option key={u._id} value={u._id}>{u.username} ({u.email})</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Save Project</button>
          </form>
        </div>
      )}

      {showTaskForm && user.role === 'Admin' && (
        <div className="card">
          <h3>Create New Task</h3>
          <form onSubmit={handleCreateTask} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Project</label>
              <select className="form-control" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} required>
                <option value="">Select a project...</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Task Title</label>
              <input type="text" className="form-control" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="form-control" value={newTask.assignee} onChange={e => setNewTask({...newTask, assignee: e.target.value})} required>
                <option value="">Select an assignee...</option>
                {allUsers.map(u => (
                  <option key={u._id} value={u._id}>{u.username}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="form-control" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary">Save Task</button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {projects.map(project => (
          <div key={project._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--primary-color)' }}>{project.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{project.description}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.875rem', fontWeight: '500', marginBottom: '1rem' }}>
              <Users size={16} />
              {project.members.length} Members
            </div>
            <div style={{ marginTop: '1rem' }}>
              {project.members.map(m => (
                <span key={m._id} className="badge" style={{ backgroundColor: 'white', color: 'var(--text-main)', border: '1px solid var(--border-color)', marginRight: '0.5rem', marginBottom: '0.5rem' }}>
                  {m.username}
                </span>
              ))}
            </div>
          </div>
        ))}
        {projects.length === 0 && <p>No projects found. Create one to get started!</p>}
      </div>
    </div>
  );
};

export default Projects;
