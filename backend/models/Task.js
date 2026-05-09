const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  dueDate: {
    type: Date,
    required: true
  },
  statusChangeFrequency: {
    type: Number,
    default: 0
  },
  overdueProbability: {
    type: Number,
    default: null
  }
}, { timestamps: true });

// Pre-save hook to track status changes
TaskSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusChangeFrequency += 1;
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);
