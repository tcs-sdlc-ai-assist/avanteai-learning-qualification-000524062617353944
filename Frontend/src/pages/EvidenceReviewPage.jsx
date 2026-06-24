import { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import EvidenceTable from '../components/evidence/EvidenceTable';
import { getPreview } from '../services/evidenceService';
import { FileSearch } from 'lucide-react';

const STATUS_OPTIONS = ['All', 'Validated', 'Exception', 'Pending'];
const CONFIDENCE_OPTIONS = ['All', 'High', 'Medium', 'Low'];

export default function EvidenceReviewPage() {
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [confidenceFilter, setConfidenceFilter] = useState('All');

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getPreview('latest');
      setEvidence(response.data?.records || response.data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Failed to load evidence records.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvidence();
  }, [fetchEvidence]);

  const filteredEvidence = useMemo(() => {
    let result = evidence;

    if (statusFilter !== 'All') {
      result = result.filter(
        (item) =>
          item.validationStatus?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (confidenceFilter !== 'All') {
      result = result.filter(
        (item) =>
          item.confidence?.toLowerCase() === confidenceFilter.toLowerCase()
      );
    }

    return result;
  }, [evidence, statusFilter, confidenceFilter]);

  const handleDismissError = useCallback(() => {
    setError('');
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Evidence Review
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Review and filter validated evidence records.
        </p>
      </div>

      {error && (
        <Alert variant="error" message={error} onDismiss={handleDismissError} />
      )}

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[160px]">
            <label
              htmlFor="status-filter"
              className="block text-xs font-medium text-foreground-muted mb-1"
            >
              Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[160px]">
            <label
              htmlFor="confidence-filter"
              className="block text-xs font-medium text-foreground-muted mb-1"
            >
              Confidence
            </label>
            <select
              id="confidence-filter"
              value={confidenceFilter}
              onChange={(e) => setConfidenceFilter(e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {CONFIDENCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Loading skeleton */}
      {loading && (
        <Card>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton width="15%" height={16} />
                <Skeleton width="20%" height={16} />
                <Skeleton width="10%" height={16} />
                <Skeleton width="15%" height={16} />
                <Skeleton width="12%" height={16} />
                <Skeleton width="12%" height={16} />
                <Skeleton width="10%" height={16} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Empty state */}
      {!loading && !error && evidence.length === 0 && (
        <Card>
          <EmptyState
            icon={FileSearch}
            message="No evidence records found. Upload evidence to get started."
            actionLabel="Refresh"
            onAction={fetchEvidence}
          />
        </Card>
      )}

      {/* Filtered empty state */}
      {!loading &&
        evidence.length > 0 &&
        filteredEvidence.length === 0 && (
          <Card>
            <EmptyState
              icon={FileSearch}
              message="No records match the selected filters."
            />
          </Card>
        )}

      {/* Evidence table */}
      {!loading && filteredEvidence.length > 0 && (
        <Card>
          <EvidenceTable
            data={filteredEvidence}
            loading={false}
            onRefresh={fetchEvidence}
          />
        </Card>
      )}
    </div>
  );
}
