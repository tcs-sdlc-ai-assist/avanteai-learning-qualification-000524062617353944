import PropTypes from 'prop-types';
import clsx from 'clsx';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

const variantConfig = {
  info: {
    bg: 'bg-blue-50 border-blue-200 text-blue-800',
    Icon: Info,
    live: 'polite',
  },
  success: {
    bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle,
    live: 'polite',
  },
  warning: {
    bg: 'bg-amber-50 border-amber-200 text-amber-800',
    Icon: AlertTriangle,
    live: 'polite',
  },
  error: {
    bg: 'bg-red-50 border-red-200 text-red-800',
    Icon: AlertCircle,
    live: 'assertive',
  },
};

function Alert({ variant = 'info', message, onDismiss, className }) {
  const config = variantConfig[variant];
  const IconComponent = config.Icon;

  return (
    <div
      role="alert"
      aria-live={config.live}
      className={clsx(
        'flex items-start gap-3 rounded-md border p-4',
        config.bg,
        className
      )}
    >
      <IconComponent size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
      <p className="flex-1 text-sm">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 p-0.5 rounded hover:bg-black/5 transition-colors duration-150"
          aria-label="Dismiss"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['info', 'success', 'warning', 'error']),
  message: PropTypes.string.isRequired,
  onDismiss: PropTypes.func,
  className: PropTypes.string,
};

export default Alert;
