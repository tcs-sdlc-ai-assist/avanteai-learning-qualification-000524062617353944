import { useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const variantConfig = {
  success: {
    bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle,
  },
  error: {
    bg: 'bg-red-50 border-red-200 text-red-800',
    Icon: AlertCircle,
  },
  info: {
    bg: 'bg-blue-50 border-blue-200 text-blue-800',
    Icon: Info,
  },
  warning: {
    bg: 'bg-amber-50 border-amber-200 text-amber-800',
    Icon: AlertTriangle,
  },
};

function Toast({ id, type = 'info', message, duration = 5000, onDismiss }) {
  const config = variantConfig[type] || variantConfig.info;
  const IconComponent = config.Icon;

  useEffect(() => {
    if (duration <= 0) return;
    const timer = setTimeout(() => {
      onDismiss(id);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);

  return (
    <div
      className={clsx(
        'flex items-start gap-3 rounded-md border p-4 shadow-overlay min-w-[320px] max-w-md',
        'animate-slide-in',
        config.bg
      )}
      role="alert"
    >
      <IconComponent size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
      <p className="flex-1 text-sm">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="shrink-0 p-0.5 rounded hover:bg-black/5 transition-colors duration-150"
        aria-label="Dismiss"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

Toast.propTypes = {
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  type: PropTypes.oneOf(['success', 'error', 'info', 'warning']),
  message: PropTypes.string.isRequired,
  duration: PropTypes.number,
  onDismiss: PropTypes.func.isRequired,
};

export default Toast;
