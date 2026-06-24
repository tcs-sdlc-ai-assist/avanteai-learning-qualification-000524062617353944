import PropTypes from 'prop-types';
import Skeleton from '../common/Skeleton';

/**
 * Formats an ISO date string to a readable locale date-time.
 * @param {string|null} dateStr
 * @returns {string}
 */
function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

/**
 * Formats a changeset object as a readable JSON string.
 * @param {*} changeset
 * @returns {string}
 */
function formatChangeset(changeset) {
  if (!changeset) return '{}';
  try {
    return JSON.stringify(changeset, null, 2);
  } catch {
    return String(changeset);
  }
}

function PolicyVersionHistory({ versions, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={`skeleton-${i}`} className="border border-border rounded-md p-4 space-y-2">
            <Skeleton width="40%" height={16} />
            <Skeleton width="60%" height={14} />
            <Skeleton width="100%" height={48} />
          </div>
        ))}
      </div>
    );
  }

  if (!versions || versions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-foreground-muted">No version history available.</p>
      </div>
    );
  }

  const sorted = [...versions].sort((a, b) => (b.versionNumber ?? 0) - (a.versionNumber ?? 0));

  return (
    <div className="space-y-3">
      {sorted.map((version) => (
        <div
          key={version.versionNumber ?? version.id}
          className="border border-border rounded-md p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Version {version.versionNumber}
            </span>
            <span className="text-xs text-foreground-muted">
              {formatDateTime(version.changedAt)}
            </span>
          </div>
          <p className="text-xs text-foreground-muted">
            Changed by: {version.changedBy || '—'}
          </p>
          <pre className="bg-gray-50 border border-border rounded p-3 text-xs text-foreground overflow-x-auto">
            <code>{formatChangeset(version.changeset)}</code>
          </pre>
        </div>
      ))}
    </div>
  );
}

PolicyVersionHistory.propTypes = {
  versions: PropTypes.arrayOf(
    PropTypes.shape({
      versionNumber: PropTypes.number,
      changedBy: PropTypes.string,
      changedAt: PropTypes.string,
      changeset: PropTypes.any,
    })
  ),
  loading: PropTypes.bool,
};

export default PolicyVersionHistory;
