import { classNames } from '../../utils/helpers';

export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-6',
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={classNames(
        'glass-card',
        padding,
        hover &&
          'cursor-pointer hover:bg-dark-800/70 hover:border-dark-600/50 hover:shadow-lg hover:shadow-primary-500/5 hover:-translate-y-0.5 transition-all duration-300',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}
