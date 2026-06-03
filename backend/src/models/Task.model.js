/**
 * @module models/Task
 * @description Mongoose schema for the Task collection.
 * Supports text search, compound indexing for filtered queries, and soft-deletion.
 */

const mongoose = require('mongoose');
const { TASK_STATUS, TASK_PRIORITY } = require('../utils/constants');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.PENDING,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    dueDate: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user'],
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

/* ── Indexes ─────────────────────────────────────────────────────────── */
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ createdBy: 1, status: 1 });
taskSchema.index({ createdBy: 1, priority: 1 });

/* ── Pre-find hooks: exclude soft-deleted documents ──────────────────── */
taskSchema.pre('find', function preFind() {
  this.where({ isDeleted: false });
});

taskSchema.pre('findOne', function preFindOne() {
  this.where({ isDeleted: false });
});

taskSchema.pre('countDocuments', function preCount() {
  this.where({ isDeleted: false });
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
