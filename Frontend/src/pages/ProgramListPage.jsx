import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/ToastProvider';
import ProgramTable from '../components/programs/ProgramTable';
import ProgramForm from '../components/programs/ProgramForm';
import {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
} from '../services/programService';

function ProgramListPage() {
  const { addToast } = useToast();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getPrograms();
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setPrograms(data);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load programs.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleOpenCreate = useCallback(() => {
    setEditingProgram(null);
    setFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((program) => {
    setEditingProgram(program);
    setFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setFormOpen(false);
    setEditingProgram(null);
  }, []);

  const handleSubmit = useCallback(
    async (payload) => {
      setSubmitting(true);
      try {
        if (editingProgram) {
          await updateProgram(editingProgram.id, payload);
          addToast({ type: 'success', message: 'Program updated successfully.' });
        } else {
          await createProgram(payload);
          addToast({ type: 'success', message: 'Program created successfully.' });
        }
        handleCloseForm();
        await fetchPrograms();
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to save program.';
        addToast({ type: 'error', message });
      } finally {
        setSubmitting(false);
      }
    },
    [editingProgram, addToast, handleCloseForm, fetchPrograms]
  );

  const handleDeleteRequest = useCallback((program) => {
    setDeleteTarget(program);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteProgram(deleteTarget.id);
      addToast({ type: 'success', message: 'Program deleted successfully.' });
      setDeleteTarget(null);
      await fetchPrograms();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to delete program.';
      addToast({ type: 'error', message });
    }
  }, [deleteTarget, addToast, fetchPrograms]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Programs</h1>
          <p className="text-sm text-foreground-muted mt-1">
            Manage compliance training programs
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus size={16} aria-hidden="true" />
          Add Program
        </Button>
      </div>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      <Card>
        <ProgramTable
          programs={programs}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteRequest}
          loading={loading}
        />
      </Card>

      <Modal
        isOpen={formOpen}
        onClose={handleCloseForm}
        title={editingProgram ? 'Edit Program' : 'Add Program'}
        size="md"
      >
        <ProgramForm
          initialData={editingProgram}
          onSubmit={handleSubmit}
          onCancel={handleCloseForm}
          loading={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deleteTarget != null}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        title="Delete Program"
        message={`Are you sure you want to delete "${deleteTarget?.name || 'this program'}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

ProgramListPage.propTypes = {};

export default ProgramListPage;
