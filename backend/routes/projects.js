const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { auth, adminAuth } = require('../middleware/auth');

// Get all projects
router.get('/', auth, async (req, res, next) => {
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
    next(err);
  }
});

// Create a project (Admin only)
router.post('/', adminAuth, async (req, res, next) => {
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
    next(err);
  }
});

// Update project (Admin only)
router.put('/:id', adminAuth, async (req, res, next) => {
  try {
    const { name, description, members } = req.body;
    const project = await Project.findByIdAndUpdate(req.params.id, { name, description, members }, { new: true });
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// Delete project (Admin only)
router.delete('/:id', adminAuth, async (req, res, next) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
