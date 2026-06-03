import { classNames } from '../../utils/helpers';

const colorVariants = {
  primary: {
    icon: 'bg-primary-500/10 text-primary-400',
    border: 'border-l-primary-500',
  },
  indigo: {
    icon: 'bg-primary-500/10 text-primary-400',
    border: 'border-l-primary-500',
  },
  amber: {
    icon: 'bg-amber-500/10 text-amber-400',
    border: 'border-l-amber-500',
  },
  blue: {
    icon: 'bg-blue-500/10 text-blue-400',
    border: 'border-l-blue-500',
  },
  emerald: {
    icon: 'bg-emerald-500/10 text-emerald-400',
    border: 'border-l-emerald-500',
  },
  rose: {
    icon: 'bg-rose-500/10 text-rose-400',
    border: 'border-l-rose-500',
  },
  purple: {
    icon: 'bg-purple-500/10 text-purple-400',
    border: 'border-l-purple-500',
  },
};

export default function StatCard({ icon, label, value, color = 'primary', loading = false }) {
  const variant = colorVariants[color] || colorVariants.primary;

  if (loading) {
    return (
      <div
        className={classNames(
          'glass-card p-5 border-l-4 transition-all duration-300 animate-pulse',
          variant.border
        )}
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-dark-800 flex-shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-dark-800 rounded w-2/3" />
            <div className="h-5 bg-dark-800 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={classNames(
        'glass-card p-5 border-l-4 transition-all duration-300 hover:bg-dark-800/70 hover:shadow-lg',
        variant.border
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={classNames(
            'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
            variant.icon
          )}
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium text-dark-500 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl font-bold text-dark-50 mt-0.5">{value}</p>
        </div>
      </div>
    </div>
  );
}
