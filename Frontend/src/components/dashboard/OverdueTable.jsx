import PropTypes from 'prop-types';
import clsx from 'clsx';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';

function isOverdue(deadline) {
  if (!deadline) return false;
  return new Date(deadline) < new Date();
}

const statusVariant = {
  Overdue: 'error',
  'Past Due': 'error',
  Pending: 'warning',
  'In Progress': 'info',
};

const columns = [
  {
    key: 'employeeName',
    label: 'Employee',
    sortable: true,
  },
  {
    key: 'courseName',
    label: 'Course',
    sortable: true,
  },
  {
    key: 'slaDeadline',
    label: 'SLA Deadline',
    sortable: true,
    render: (val, row) => {
      const overdue = isOverdue(val);
      return (
        <span
          className={clsx(
            'text-sm',
            overdue ? 'text-red-600 font-medium' : 'text-foreground'
          )}
        >
          {val ? new Date(val).toLocaleDateString() : '—'}
        </span>
      );
    },
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    render: (val) => (
      <StatusBadge variant={statusVariant[val] || 'neutral'}>
        {val}
      </StatusBadge>
    ),
  },
];

function OverdueTable({ data, loading }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      searchable={true}
    />
  );
}

OverdueTable.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
};

export default OverdueTable;
