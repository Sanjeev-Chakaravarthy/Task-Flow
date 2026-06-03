import { forwardRef } from 'react';
import { classNames } from '../../utils/helpers';

const Input = forwardRef(function Input(
  {
    label,
    error,
    icon,
    type = 'text',
    className = '',
    containerClassName = '',
    options = [],
    rows = 4,
    ...props
  },
  ref
) {
  const baseClasses =
    'w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2.5 text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all duration-200 text-sm';
  const errorClasses = error
    ? 'border-rose-500/50 focus:ring-rose-500/50 focus:border-rose-500'
    : '';
  const iconClasses = icon ? 'pl-10' : '';

  const renderInput = () => {
    if (type === 'textarea') {
      return (
        <textarea
          ref={ref}
          rows={rows}
          className={classNames(baseClasses, errorClasses, className, 'resize-none')}
          {...props}
        />
      );
    }

    if (type === 'select') {
      return (
        <select
          ref={ref}
          className={classNames(baseClasses, errorClasses, iconClasses, className, 'appearance-none cursor-pointer')}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        ref={ref}
        type={type}
        className={classNames(baseClasses, errorClasses, iconClasses, className)}
        {...props}
      />
    );
  };

  return (
    <div className={classNames('space-y-1.5', containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-dark-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && type !== 'textarea' && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-dark-500">
            {icon}
          </div>
        )}
        {renderInput()}
        {type === 'select' && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg className="w-4 h-4 text-dark-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
