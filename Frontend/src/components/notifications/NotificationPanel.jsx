import PropTypes from 'prop-types';
import { X } from 'lucide-react';

/**
 * Returns a human-readable relative time string.
 * @param {string} timestamp
 * @returns {string}
 */
function relativeTime(timestamp) {
  if (!timestamp) return '';
  try {
    const now = Date.now();
    const then = new Date(timestamp).getTime();
    const diffMs = now - then;
    if (diffMs < 0) return 'just now';

    const seconds = Math.floor(diffMs / 1000);
    if (seconds < 60) return `${seconds}s ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  } catch {
    return '';
  }
}

function NotificationPanel({ alerts, onMarkRead, onClose }) {
  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-border rounded-md shadow-lg z-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-medium text-foreground">Notifications</h3>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded text-foreground-muted hover:text-foreground hover:bg-gray-100 transition-colors duration-150"
          aria-label="Close notifications"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Alert list */}
      <div className="max-h-80 overflow-y-auto">
        {(!alerts || alerts.length === 0) ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-sm text-foreground-muted">No notifications</p>
          </div>
        ) : (
          <ul role="list" className="divide-y divide-border">
            {alerts.map((alert) => (
              <li key={alert.id}>
                <button
                  type="button"
                  onClick={() => onMarkRead(alert.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors duration-100 flex items-start gap-3"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                      alert.isRead ? 'bg-transparent' : 'bg-primary-600'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${
                        alert.isRead
                          ? 'text-foreground-muted'
                          : 'text-foreground font-medium'
                      }`}
                    >
                      {alert.message}
                    </p>
                    <p className="text-xs text-foreground-muted mt-0.5">
                      {relativeTime(alert.timestamp || alert.createdAt)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

NotificationPanel.propTypes = {
  alerts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      message: PropTypes.string,
      timestamp: PropTypes.string,
      createdAt: PropTypes.string,
      isRead: PropTypes.bool,
    })
  ),
  onMarkRead: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default NotificationPanel;
