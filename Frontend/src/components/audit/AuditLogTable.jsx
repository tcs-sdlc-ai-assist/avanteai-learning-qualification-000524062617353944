import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import Skeleton from '../common/Skeleton';
import EmptyState from '../common/EmptyState';

const COLUMNS = [
  { key: 'timestamp', label: 'Timestamp', sortable: true },
  { key: 'user', label: 'User', sortable: true },
  { key: 'action', label: 'Action', sortable: true },
  { key: 'entity', label: 'Entity', sortable: false },
  { key: 'entityId', label: 'Entity ID', sortable: false },
  { key: 'details', label: 'Details', sortable: false },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50];

/**
 * Format an ISO timestamp to a readable locale string.
 * @param {string} value - ISO date string
 * @returns {string}
 */
function formatTimestamp(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return value;
  }
}

const DETAILS_TRUNCATE_LENGTH = 80;

function AuditLogTable({
  data,
  loading = false,
  totalCount = 0,
  page = 1,
  pageSize = 10,
  onPageChange,
  onSort,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [expandedRows, setExpandedRows] = useState({});

  const handleSort = useCallback(
    (key) => {
      let newDir = 'asc';
      if (sortKey === key) {
        newDir = sortDir === 'asc' ? 'desc' : 'asc';
      }
      setSortKey(key);
      setSortDir(newDir);
      if (onSort) {
        onSort(key, newDir);
      }
    },
    [sortKey, sortDir, onSort]
  );

  const toggleExpand = useCallback((rowIdx) => {
    setExpandedRows((prev) => ({ ...prev, [rowIdx]: !prev[rowIdx] }));
  }, []);

  const getAriaSortValue = (col) => {
    if (!col.sortable) return undefined;
    if (sortKey !== col.key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIdx = (page - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalCount);
  const rows = data || [];

  const renderCellValue = (col, row, rowIdx) => {
    if (col.key === 'timestamp') {
      return formatTimestamp(row[col.key]);
    }
    if (col.key === 'details') {
      const raw = row[col.key];
      if (!raw) return '—';
      const text = typeof raw === 'object' ? JSON.stringify(raw) : String(raw);
      if (text.length <= DETAILS_TRUNCATE_LENGTH) return text;
      const isExpanded = expandedRows[rowIdx];
      return (
        <span>
          {isExpanded ? text : `${text.slice(0, DETAILS_TRUNCATE_LENGTH)}…`}
          <button
            type="button"
            onClick={() => toggleExpand(rowIdx)}
            className="ml-1 text-primary-600 hover:text-primary-700 text-xs font-medium transition-colors duration-150"
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </button>
        </span>
      );
    }
    return row[col.key] ?? '—';
  };

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="overflow-x-auto border border-border rounded-md">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-gray-50">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={getAriaSortValue(col)}
                  className={clsx(
                    'px-4 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider',
                    col.sortable && 'cursor-pointer select-none hover:text-foreground'
                  )}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      sortDir === 'asc' ? (
                        <ChevronUp size={14} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={14} aria-hidden="true" />
                      )
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading &&
              Array.from({ length: pageSize }).map((_, i) => (
                <tr key={`skeleton-${i}`}>
                  {COLUMNS.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton width="75%" height={16} />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && rows.length > 0 &&
              rows.map((row, rowIdx) => (
                <tr
                  key={row.id ?? rowIdx}
                  className="hover:bg-gray-50 transition-colors duration-100"
                >
                  {COLUMNS.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-foreground">
                      {renderCellValue(col, row, rowIdx)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>

        {/* Empty states */}
        {!loading && rows.length === 0 && (
          <EmptyState message="No audit log entries found." />
        )}
      </div>

      {/* Pagination */}
      {!loading && totalCount > 0 && (
        <div className="flex items-center justify-between text-sm text-foreground-muted">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                if (onPageChange) {
                  onPageChange(1, Number(e.target.value));
                }
              }}
              className="border border-border rounded bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {PAGE_SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Showing {totalCount > 0 ? startIdx + 1 : 0}–{endIdx} of {totalCount}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange && onPageChange(page - 1, pageSize)}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange && onPageChange(page + 1, pageSize)}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                aria-label="Next page"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

AuditLogTable.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
  totalCount: PropTypes.number,
  page: PropTypes.number,
  pageSize: PropTypes.number,
  onPageChange: PropTypes.func,
  onSort: PropTypes.func,
};

export default AuditLogTable;
