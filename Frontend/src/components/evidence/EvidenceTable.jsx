import { useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { RefreshCw } from 'lucide-react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

const validationStatusVariant = {
  validated: 'success',
  exception: 'error',
  pending: 'warning',
};

const confidenceVariant = {
  high: 'success',
  medium: 'warning',
  low: 'error',
};

function EvidenceTable({ data, loading = false, onRefresh }) {
  const columns = useMemo(
    () => [
      { key: 'employeeId', label: 'Employee ID' },
      { key: 'course', label: 'Course' },
      {
        key: 'score',
        label: 'Score',
        sortable: true,
        render: (value) => (value != null ? String(value) : '—'),
      },
      {
        key: 'completionDate',
        label: 'Completion Date',
        sortable: true,
        render: (value) => (value ? new Date(value).toLocaleDateString() : '—'),
      },
      {
        key: 'validationStatus',
        label: 'Validation Status',
        render: (value) => {
          const variant =
            validationStatusVariant[value?.toLowerCase()] || 'neutral';
          return (
            <StatusBadge variant={variant}>
              {value || 'Unknown'}
            </StatusBadge>
          );
        },
      },
      {
        key: 'confidence',
        label: 'Confidence',
        sortable: true,
        render: (value) => {
          const variant =
            confidenceVariant[value?.toLowerCase()] || 'neutral';
          return (
            <StatusBadge variant={variant}>
              {value || 'N/A'}
            </StatusBadge>
          );
        },
      },
      {
        key: 'exceptionFlag',
        label: 'Exception Flag',
        render: (value) =>
          value ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
              <span
                className="inline-block h-2 w-2 rounded-full bg-red-500"
                aria-hidden="true"
              />
              Exception
            </span>
          ) : (
            <span className="text-xs text-foreground-muted">—</span>
          ),
      },
    ],
    []
  );

  const handleRetry = useCallback(() => {
    if (onRefresh) {
      onRefresh();
    }
  }, [onRefresh]);

  return (
    <div className="space-y-3">
      {onRefresh && (
        <div className="flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRetry}
            disabled={loading}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      )}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        searchable={true}
        onRetry={onRefresh}
      />
    </div>
  );
}

EvidenceTable.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
};

export default EvidenceTable;
