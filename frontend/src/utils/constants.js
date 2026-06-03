export const TASK_STATUS = {
  PENDING: { value: 'pending', label: 'Pending', color: 'amber' },
  IN_PROGRESS: { value: 'in-progress', label: 'In Progress', color: 'blue' },
  COMPLETED: { value: 'completed', label: 'Completed', color: 'emerald' },
};

export const TASK_PRIORITY = {
  LOW: { value: 'low', label: 'Low', color: 'slate' },
  MEDIUM: { value: 'medium', label: 'Medium', color: 'amber' },
  HIGH: { value: 'high', label: 'High', color: 'rose' },
};

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc', label: 'Oldest First' },
  { value: 'dueDate:asc', label: 'Due Date (Ascending)' },
  { value: 'dueDate:desc', label: 'Due Date (Descending)' },
  { value: 'priority:desc', label: 'Priority' },
  { value: 'title:asc', label: 'Title (A-Z)' },
];

export const STATUS_COLORS = {
  pending: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    dot: 'bg-amber-400',
  },
  'in-progress': {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
    dot: 'bg-blue-400',
  },
  completed: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
};

export const PRIORITY_COLORS = {
  low: {
    bg: 'bg-slate-500/10',
    text: 'text-slate-400',
    border: 'border-slate-500/30',
  },
  medium: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
  },
  high: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
  },
};

export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};
