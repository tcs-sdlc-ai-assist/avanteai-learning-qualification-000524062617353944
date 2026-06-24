import { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { AlertCircle, Eye } from 'lucide-react';
import Card from '../components/common/Card';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useToast } from '../components/common/ToastProvider';
import SLACountdown from '../components/exceptions/SLACountdown';
import ExceptionDecisionModal from '../components/exceptions/ExceptionDecisionModal';
import {
  getExceptionQueue,
  approveException,
  overrideException,
  rejectException,
} from '../services/exceptionService';

const STATUS_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'All', label: 'All' },
];

const statusVariantMap = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error',
  Overridden: 'info',
};

function ExceptionQueuePage() {
  const { addToast } = useToast();
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [selectedExc, setSelectedExc] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchExceptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const response = await getExceptionQueue(params);
      const data = Array.isArray(response.data) ? response.data : response.data?.data || [];
      setExceptions(data);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to load exception queue.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  const sortedExceptions = useMemo(() => {
    return [...exceptions].sort((a, b) => {
      const aDate = a.slaDeadline ? new Date(a.slaDeadline).getTime() : Infinity;
      const bDate = b.slaDeadline ? new Date(b.slaDeadline).getTime() : Infinity;
      return aDate - bDate;
    });
  }, [exceptions]);

  const handleOpenModal = useCallback((exc) => {
    setSelectedExc(exc);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedExc(null);
  }, []);

  const handleDecision = useCallback(
    async (action, id, justification) => {
      try {
        if (action === 'approve') {
          await approveException(id);
        } else if (action === 'override') {
          await overrideException(id, justification);
        } else if (action === 'reject') {
          await rejectException(id);
        }

        const actionLabel = action.charAt(0).toUpperCase() + action.slice(1);
        addToast({ type: 'success', message: `Exception ${actionLabel.toLowerCase()}d successfully.` });
        await fetchExceptions();
      } catch (err) {
        const message =
          err?.response?.data?.message || err?.message || 'Decision failed. Please try again.';
        addToast({ type: 'error', message });
        throw err;
      }
    },
    [addToast, fetchExceptions]
  );

  const columns = useMemo(
    () => [
      {
        key: 'employeeId',
        label: 'Employee',
        sortable: true,
      },
      {
        key: 'course',
        label: 'Course',
        sortable: true,
      },
      {
        key: 'confidence',
        label: 'Confidence',
        sortable: true,
        render: (val) => (val != null ? `${val}%` : '—'),
      },
      {
        key: 'slaDeadline',
        label: 'SLA Deadline',
        sortable: true,
        render: (val) =>
          val ? <SLACountdown deadline={val} /> : <span className="text-foreground-muted">—</span>,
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
    ],
    []
  );

  const rowActions = useCallback(
    (row) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          handleOpenModal(row);
        }}
        aria-label={`Review exception for ${row.employeeId || 'employee'}`}
      >
        <Eye size={16} aria-hidden="true" />
        Review
      </Button>
    ),
    [handleOpenModal]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Exception Queue</h1>
          <p className="text-sm text-foreground-muted mt-1">
            Review and process compliance exceptions
          </p>
        </div>
      </div>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <label
              htmlFor="status-filter"
              className="text-sm font-medium text-foreground"
            >
              Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-border rounded bg-white px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <span className="text-sm text-foreground-muted">
            {!loading && `${sortedExceptions.length} exception${sortedExceptions.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        <DataTable
          columns={columns}
          data={sortedExceptions}
          loading={loading}
          error={error && !loading ? error : null}
          onRetry={fetchExceptions}
          rowActions={rowActions}
          searchable
        />
      </Card>

      <ExceptionDecisionModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        exception={selectedExc}
        onDecision={handleDecision}
      />
    </div>
  );
}

ExceptionQueuePage.propTypes = {};

export default ExceptionQueuePage;
