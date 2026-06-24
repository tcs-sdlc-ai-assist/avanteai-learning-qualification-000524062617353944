import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Skeleton from '../components/common/Skeleton';
import { useToast } from '../components/common/ToastProvider';
import PolicyForm from '../components/programs/PolicyForm';
import PolicyVersionHistory from '../components/programs/PolicyVersionHistory';
import { getProgram } from '../services/programService';
import {
  getPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
  getPolicyVersions,
} from '../services/policyService';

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

function ProgramDetailPage() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [program, setProgram] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  // Policy form modal
  const [policyFormOpen, setPolicyFormOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Version history
  const [selectedPolicyId, setSelectedPolicyId] = useState(null);
  const [versions, setVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const [programRes, policiesRes] = await Promise.all([
        getProgram(id),
        getPolicies(id),
      ]);
      const programData = programRes.data?.data ?? programRes.data;
      if (!programData) {
        setNotFound(true);
        return;
      }
      setProgram(programData);
      const policiesData = Array.isArray(policiesRes.data)
        ? policiesRes.data
        : policiesRes.data?.data || [];
      setPolicies(policiesData);
    } catch (err) {
      if (err?.response?.status === 404) {
        setNotFound(true);
      } else {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load program details.';
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchVersions = useCallback(async (policyId) => {
    setVersionsLoading(true);
    try {
      const response = await getPolicyVersions(policyId);
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setVersions(data);
    } catch {
      setVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  }, []);

  const handleSelectPolicy = useCallback(
    (policyId) => {
      if (selectedPolicyId === policyId) {
        setSelectedPolicyId(null);
        setVersions([]);
      } else {
        setSelectedPolicyId(policyId);
        fetchVersions(policyId);
      }
    },
    [selectedPolicyId, fetchVersions]
  );

  // Policy CRUD
  const handleOpenCreatePolicy = useCallback(() => {
    setEditingPolicy(null);
    setPolicyFormOpen(true);
  }, []);

  const handleOpenEditPolicy = useCallback((policy) => {
    setEditingPolicy(policy);
    setPolicyFormOpen(true);
  }, []);

  const handleClosePolicyForm = useCallback(() => {
    setPolicyFormOpen(false);
    setEditingPolicy(null);
  }, []);

  const handlePolicySubmit = useCallback(
    async (payload) => {
      setSubmitting(true);
      try {
        if (editingPolicy) {
          await updatePolicy(editingPolicy.id, payload);
          addToast({ type: 'success', message: 'Policy updated successfully.' });
        } else {
          await createPolicy(payload);
          addToast({ type: 'success', message: 'Policy created successfully.' });
        }
        handleClosePolicyForm();
        await fetchData();
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to save policy.';
        addToast({ type: 'error', message });
      } finally {
        setSubmitting(false);
      }
    },
    [editingPolicy, addToast, handleClosePolicyForm, fetchData]
  );

  const handleDeletePolicyRequest = useCallback((policy) => {
    setDeleteTarget(policy);
  }, []);

  const handleDeletePolicyConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deletePolicy(deleteTarget.id);
      addToast({ type: 'success', message: 'Policy deleted successfully.' });
      setDeleteTarget(null);
      if (selectedPolicyId === deleteTarget.id) {
        setSelectedPolicyId(null);
        setVersions([]);
      }
      await fetchData();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to delete policy.';
      addToast({ type: 'error', message });
    }
  }, [deleteTarget, addToast, selectedPolicyId, fetchData]);

  const handleDeletePolicyCancel = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  // 404 state
  if (notFound) {
    return (
      <div className="space-y-6">
        <Link
          to="/programs"
          className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors duration-150"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Programs
        </Link>
        <Card>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-lg font-medium text-foreground mb-2">
              Program Not Found
            </p>
            <p className="text-sm text-foreground-muted">
              The program you are looking for does not exist or has been removed.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Skeleton width={120} height={16} />
        </div>
        <Card>
          <div className="space-y-4">
            <Skeleton width="50%" height={24} />
            <Skeleton width="30%" height={16} />
            <Skeleton width="40%" height={16} />
            <Skeleton width="20%" height={16} />
          </div>
        </Card>
        <Card>
          <Skeleton width="100%" height={200} />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/programs"
        className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors duration-150"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Programs
      </Link>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Program Info */}
      <Card>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-foreground">
              {program?.name}
            </h1>
            <StatusBadge variant={statusVariantMap[program?.status] || 'neutral'}>
              {program?.status || 'Unknown'}
            </StatusBadge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-foreground-muted">Target Audience</span>
              <p className="text-foreground font-medium mt-0.5">
                {program?.targetAudience || '—'}
              </p>
            </div>
            <div>
              <span className="text-foreground-muted">Due Date</span>
              <p className="text-foreground font-medium mt-0.5">
                {formatDate(program?.dueDate)}
              </p>
            </div>
            <div>
              <span className="text-foreground-muted">Policies</span>
              <p className="text-foreground font-medium mt-0.5">
                {policies.length}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Policies */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-foreground">Policies</h2>
          <Button size="sm" onClick={handleOpenCreatePolicy}>
            <Plus size={14} aria-hidden="true" />
            Add Policy
          </Button>
        </div>

        {policies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-foreground-muted">
              No policies have been added to this program yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {policies.map((policy) => (
              <div
                key={policy.id}
                className="border border-border rounded-md p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <p className="font-medium text-foreground">
                      Min Score: {policy.minScore}
                    </p>
                    <p className="text-foreground-muted mt-0.5">
                      Retake Allowed: {policy.retakeAllowed ? 'Yes' : 'No'}
                    </p>
                    {policy.exemptions && (
                      <p className="text-foreground-muted mt-0.5">
                        Exemptions: {policy.exemptions}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSelectPolicy(policy.id)}
                      aria-label="View version history"
                    >
                      {selectedPolicyId === policy.id ? 'Hide History' : 'History'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEditPolicy(policy)}
                      aria-label="Edit policy"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePolicyRequest(policy)}
                      aria-label="Delete policy"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {selectedPolicyId === policy.id && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h3 className="text-sm font-medium text-foreground mb-3">
                      Version History
                    </h3>
                    {versionsLoading ? (
                      <div className="flex items-center justify-center py-6">
                        <LoadingSpinner size="sm" />
                      </div>
                    ) : (
                      <PolicyVersionHistory
                        versions={versions}
                        loading={false}
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Policy Form Modal */}
      <Modal
        isOpen={policyFormOpen}
        onClose={handleClosePolicyForm}
        title={editingPolicy ? 'Edit Policy' : 'Add Policy'}
        size="md"
      >
        <PolicyForm
          initialData={editingPolicy}
          programId={id}
          onSubmit={handlePolicySubmit}
          onCancel={handleClosePolicyForm}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={deleteTarget != null}
        onConfirm={handleDeletePolicyConfirm}
        onCancel={handleDeletePolicyCancel}
        title="Delete Policy"
        message="Are you sure you want to delete this policy? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

ProgramDetailPage.propTypes = {};

export default ProgramDetailPage;
