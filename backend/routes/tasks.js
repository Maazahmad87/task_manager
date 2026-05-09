const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const { auth, adminAuth } = require('../middleware/auth');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

// Helper function to get ML prediction
async function getOverduePrediction(task, assigneeRole, projectMemberCount) {
  try {
    const daysUntilDue = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    
    const response = await axios.post(`${ML_SERVICE_URL}/predict-overdue`, {
      days_until_due_date: daysUntilDue,
      status_change_frequency: task.statusChangeFrequency,
      assignee_role: assigneeRole === 'Admin' ? 1 : 0,
      project_member_count: projectMemberCount
    });
    return response.data.probability;
  } catch (err) {
    console.error('Error fetching ML prediction:', err.message);
    return null;
  }
}

// Get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate('members');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Check access
    if (req.user.role !== 'Admin' && !project.members.some(m => m._id.toString() === req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'username role')
      .lean();

    // Enhance tasks with ML predictions
    const enhancedTasks = await Promise.all(tasks.map(async (task) => {
      let probability = null;
      if (task.status !== 'Completed') {
        probability = await getOverduePrediction(
          task, 
          task.assignee ? task.assignee.role : 'Member', 
          project.members.length
        );
      }
      return { ...task, overdueProbability: probability };
    }));

    res.json(enhancedTasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user dashboard tasks
router.get('/dashboard', auth, async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'Admin') {
      tasks = await Task.find().populate('assignee', 'username role').populate('project', 'name members').lean();
    } else {
      tasks = await Task.find({ assignee: req.user.id }).populate('assignee', 'username role').populate('project', 'name members').lean();
    }

    const enhancedTasks = await Promise.all(tasks.map(async (task) => {
      let probability = null;
      if (task.status !== 'Completed' && task.project) {
        probability = await getOverduePrediction(
          task, 
          task.assignee ? task.assignee.role : 'Member', 
          task.project.members.length
        );
      }
      return { ...task, overdueProbability: probability };
    }));

    res.json(enhancedTasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create task (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, description, project, assignee, dueDate } = req.body;
    const task = new Task({ title, description, project, assignee, dueDate });
    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, title, description, assignee, dueDate } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Members can only update status
    if (req.user.role !== 'Admin') {
      if (task.assignee.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to update this task' });
      }
      task.status = status || task.status;
    } else {
      task.title = title || task.title;
      task.description = description || task.description;
      task.assignee = assignee || task.assignee;
      task.dueDate = dueDate || task.dueDate;
      task.status = status || task.status;
    }

    const savedTask = await task.save();
    res.json(savedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
