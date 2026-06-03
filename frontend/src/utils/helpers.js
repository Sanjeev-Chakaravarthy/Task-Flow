import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns';

export function formatDate(date) {
  if (!date) return '—';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return format(parsed, 'MMM dd, yyyy');
}

export function formatDateTime(date) {
  if (!date) return '—';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return format(parsed, 'MMM dd, yyyy · h:mm a');
}

export function formatRelativeDate(date) {
  if (!date) return '—';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(parsed)) return 'Today';
  if (isTomorrow(parsed)) return 'Tomorrow';
  return formatDistanceToNow(parsed, { addSuffix: true });
}

export function isOverdue(dueDate, status) {
  if (!dueDate || status === 'completed') return false;
  const parsed = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate;
  return isPast(parsed);
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncateText(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}
