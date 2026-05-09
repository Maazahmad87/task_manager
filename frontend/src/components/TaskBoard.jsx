import React from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

const TaskCard = ({ task, onStatusChange }) => {
  const getRiskClass = (prob) => {
    if (prob === null) return '';
    if (prob > 0.7) return 'high-risk';
    if (prob > 0.4) return 'medium-risk';
    return 'low-risk';
  };

  const getRiskBadge = (prob) => {
    if (prob === null) return null;
    const percentage = (prob * 100).toFixed(1) + '%';
    if (prob > 0.7) return <span className="badge badge-danger">High Risk ({percentage})</span>;
    if (prob > 0.4) return <span className="badge badge-warning">Med Risk ({percentage})</span>;
    return <span className="badge badge-success">Low Risk ({percentage})</span>;
  };

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  return (
    <div className={`task-card ${getRiskClass(task.overdueProbability)}`}>
      <div className="task-title">{task.title}</div>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{task.description}</p>
      
      {task.project && (
        <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', fontWeight: 500 }}>
          Project: {task.project.name}
        </div>
      )}
      
      <div className="task-meta">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: isOverdue ? 'var(--danger)' : 'inherit' }}>
          <Clock size={14} />
          {new Date(task.dueDate).toLocaleDateString()}
        </div>
        {getRiskBadge(task.overdueProbability)}
      </div>

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
        <select 
          className="form-control" 
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          style={{ padding: '0.25rem', fontSize: '0.875rem' }}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </div>
  );
};

const TaskBoard = ({ tasks, onStatusChange }) => {
  const columns = [
    { title: 'Pending', status: 'Pending', icon: <AlertTriangle size={18} /> },
    { title: 'In Progress', status: 'In Progress', icon: <Clock size={18} /> },
    { title: 'Completed', status: 'Completed', icon: <CheckCircle2 size={18} /> }
  ];

  return (
    <div className="board">
      {columns.map(col => (
        <div key={col.status} className="board-column">
          <div className="column-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {col.icon} {col.title}
            </span>
            <span className="badge" style={{ backgroundColor: '#e2e8f0' }}>
              {tasks.filter(t => t.status === col.status).length}
            </span>
          </div>
          <div className="column-content">
            {tasks
              .filter(t => t.status === col.status)
              .map(task => (
                <TaskCard key={task._id} task={task} onStatusChange={onStatusChange} />
              ))
            }
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskBoard;
