import { useMemo } from 'react';
import PropTypes from 'prop-types';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';

const statusVariantMap = {
  valid: 'success',
  invalid: 'error',
  pending: 'warning',
  parsed: 'info',
};

function ParsedPreviewTable({ data, loading = false }) {
  const columns = useMemo(
    () => [
      { key: 'employeeId', label: 'Employee ID' },
      { key: 'program', label: 'Program' },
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
        key: 'status',
        label: 'Status',
        render: (value) => {
          const variant = statusVariantMap[value?.toLowerCase()] || 'neutral';
          return (
            <StatusBadge variant={variant}>
              {value || 'Unknown'}
            </StatusBadge>
          );
        },
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      searchable={false}
    />
  );
}

ParsedPreviewTable.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
};

export default ParsedPreviewTable;
