import {
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, SORT_OPTIONS } from '../../utils/constants';

export default function TaskFilters({ filters, onFilterChange, onClear }) {
  const handleChange = (key, value) => {
    if (key === 'sort') {
      const [sortField, sortOrder] = value.split(':');
      onFilterChange({
        ...filters,
        sort: sortField,
        order: sortOrder,
        page: 1,
      });
    } else {
      onFilterChange({ ...filters, [key]: value, page: 1 });
    }
  };

  const hasActiveFilters = !!(filters.search || filters.status || filters.priority);

  return (
    <div className="glass-card p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full bg-dark-800 border border-dark-600 rounded-lg pl-10 pr-4 py-2.5 text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
          />
        </div>

        {/* Status */}
        <div className="relative">
          <select
            value={filters.status || ''}
            onChange={(e) => handleChange('status', e.target.value)}
            className="appearance-none bg-dark-800 border border-dark-600 rounded-lg pl-3 pr-8 py-2.5 text-sm text-dark-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all cursor-pointer w-full sm:w-auto"
          >
            <option value="">All Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <HiOutlineFunnel className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dark-500 pointer-events-none" />
        </div>

        {/* Priority */}
        <div className="relative">
          <select
            value={filters.priority || ''}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="appearance-none bg-dark-800 border border-dark-600 rounded-lg pl-3 pr-8 py-2.5 text-sm text-dark-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all cursor-pointer w-full sm:w-auto"
          >
            <option value="">All Priority</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <HiOutlineFunnel className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dark-500 pointer-events-none" />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={`${filters.sort || 'createdAt'}:${filters.order || 'desc'}`}
            onChange={(e) => handleChange('sort', e.target.value)}
            className="appearance-none bg-dark-800 border border-dark-600 rounded-lg pl-3 pr-8 py-2.5 text-sm text-dark-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all cursor-pointer w-full sm:w-auto"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dark-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Clear */}
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium text-dark-400 hover:text-dark-200 hover:bg-dark-800 transition-colors"
          >
            <HiOutlineXMark className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
