const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { auth, adminAuth } = require('../middleware/auth');

// Get all projects
router.get('/', auth, async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'Admin') {
      projects = await Project.find().populate('members', 'username email').populate('createdBy', 'username');
    } else {
      // Members only see projects they are part of
      projects = await Project.find({ members: req.user.id }).populate('members', 'username email').populate('createdBy', 'username');
    }
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a project (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const project = new Project({
      name,
      description,
      members: members || [],
      createdBy: req.user.id
    });
    const savedProject = await project.save();
    res.status(201).json(savedProject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update project (Admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const project = await Project.findByIdAndUpdate(req.params.id, { name, description, members }, { new: true });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete project (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
