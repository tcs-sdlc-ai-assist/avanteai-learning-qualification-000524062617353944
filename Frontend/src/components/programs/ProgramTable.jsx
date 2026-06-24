import { useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Pencil, Trash2 } from 'lucide-react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

const statusVariantMap = {
  Active: 'success',
  Inactive: 'warning',
  Archived: 'neutral',
};

/**
 * Formats an ISO date string to a readable locale date.
 * @param {string|null} dateStr
 * @returns {string}
 */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

function ProgramTable({ programs, onEdit, onDelete, loading }) {
  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Name',
        sortable: true,
      },
      {
        key: 'targetAudience',
        label: 'Target Audience',
        sortable: false,
      },
      {
        key: 'dueDate',
        label: 'Due Date',
        sortable: true,
        render: (val) => (
          <span className="text-foreground">{formatDate(val)}</span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (val) => (
          <StatusBadge variant={statusVariantMap[val] || 'neutral'}>
            {val || 'Unknown'}
          </StatusBadge>
        ),
      },
      {
        key: 'policies',
        label: 'Policies',
        sortable: false,
        render: (val) => (
          <span className="text-foreground">
            {Array.isArray(val) ? val.length : val ?? 0}
          </span>
        ),
      },
    ],
    []
  );

  const rowActions = useCallback(
    (row) => (
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(row);
          }}
          aria-label={`Edit ${row.name || 'program'}`}
        >
          <Pencil size={14} aria-hidden="true" />
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row);
          }}
          aria-label={`Delete ${row.name || 'program'}`}
        >
          <Trash2 size={14} aria-hidden="true" />
          Delete
        </Button>
      </div>
    ),
    [onEdit, onDelete]
  );

  return (
    <DataTable
      columns={columns}
      data={programs}
      loading={loading}
      rowActions={rowActions}
      searchable
    />
  );
}

ProgramTable.propTypes = {
  programs: PropTypes.array,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default ProgramTable;
