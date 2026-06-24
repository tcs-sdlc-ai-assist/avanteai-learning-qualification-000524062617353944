import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FormField from '../common/FormField';
import SLACountdown from './SLACountdown';

const DECISION_TYPES = {
  approve: {
    label: 'Approve',
    icon: CheckCircle,
    buttonClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
    confirmTitle: 'Confirm Approval',
    confirmMessage: 'Are you sure you want to approve this exception?',
  },
  override: {
    label: 'Override',
    icon: AlertTriangle,
    buttonClass: 'bg-amber-600 text-white hover:bg-amber-700',
    confirmTitle: 'Confirm Override',
    confirmMessage: 'Are you sure you want to override this exception?',
  },
  reject: {
    label: 'Reject',
    icon: XCircle,
    buttonClass: 'bg-red-600 text-white hover:bg-red-700',
    confirmTitle: 'Confirm Rejection',
    confirmMessage: 'Are you sure you want to reject this exception?',
  },
};

const MIN_JUSTIFICATION_LENGTH = 20;

function ExceptionDecisionModal({ isOpen, onClose, exception, onDecision }) {
  const [step, setStep] = useState('details');
  const [selectedAction, setSelectedAction] = useState(null);
  const [justification, setJustification] = useState('');
  const [justificationError, setJustificationError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetState = useCallback(() => {
    setStep('details');
    setSelectedAction(null);
    setJustification('');
    setJustificationError('');
    setLoading(false);
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [resetState, onClose]);

  const handleActionSelect = useCallback((action) => {
    setSelectedAction(action);
    setJustificationError('');

    if (action === 'override') {
      setStep('override');
    } else {
      setStep('confirm');
    }
  }, []);

  const handleOverrideNext = useCallback(() => {
    if (justification.trim().length < MIN_JUSTIFICATION_LENGTH) {
      setJustificationError(
        `Justification must be at least ${MIN_JUSTIFICATION_LENGTH} characters.`
      );
      return;
    }
    setJustificationError('');
    setStep('confirm');
  }, [justification]);

  const handleBack = useCallback(() => {
    if (step === 'confirm' && selectedAction === 'override') {
      setStep('override');
    } else {
      setStep('details');
      setSelectedAction(null);
    }
  }, [step, selectedAction]);

  const handleConfirm = useCallback(async () => {
    if (!selectedAction || !exception) return;

    setLoading(true);
    try {
      await onDecision(selectedAction, exception.id, justification.trim() || undefined);
      handleClose();
    } catch {
      setLoading(false);
    }
  }, [selectedAction, exception, justification, onDecision, handleClose]);

  if (!exception) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  const renderDetails = () => (
    <>
      <dl className="space-y-3 text-sm mb-6">
        <div className="flex justify-between">
          <dt className="text-foreground-muted">Employee ID</dt>
          <dd className="text-foreground font-medium">{exception.employeeId || '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-foreground-muted">Course</dt>
          <dd className="text-foreground font-medium">{exception.course || '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-foreground-muted">Reason</dt>
          <dd className="text-foreground font-medium max-w-[60%] text-right">
            {exception.reason || '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-foreground-muted">Confidence</dt>
          <dd className="text-foreground font-medium">
            {exception.confidence != null ? `${exception.confidence}%` : '—'}
          </dd>
        </div>
        <div className="flex justify-between items-center">
          <dt className="text-foreground-muted">SLA Deadline</dt>
          <dd>
            {exception.slaDeadline ? (
              <SLACountdown deadline={exception.slaDeadline} />
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-foreground-muted">Created At</dt>
          <dd className="text-foreground font-medium">{formatDate(exception.createdAt)}</dd>
        </div>
      </dl>

      <div className="flex items-center gap-3">
        {Object.entries(DECISION_TYPES).map(([key, config]) => {
          const Icon = config.icon;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleActionSelect(key)}
              className={clsx(
                'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                config.buttonClass
              )}
            >
              <Icon size={16} aria-hidden="true" />
              {config.label}
            </button>
          );
        })}
      </div>
    </>
  );

  const renderOverride = () => (
    <>
      <p className="text-sm text-foreground-muted mb-4">
        Provide a justification for overriding this exception. Minimum{' '}
        {MIN_JUSTIFICATION_LENGTH} characters.
      </p>
      <FormField
        label="Override Justification"
        id="override-justification"
        required
        error={justificationError}
      >
        <textarea
          id="override-justification"
          value={justification}
          onChange={(e) => {
            setJustification(e.target.value);
            if (justificationError) setJustificationError('');
          }}
          rows={4}
          className={clsx(
            'w-full rounded border px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
            'transition-colors duration-150',
            justificationError ? 'border-red-500' : 'border-border'
          )}
          placeholder="Explain the reason for this override…"
          aria-required="true"
          aria-invalid={justificationError ? 'true' : undefined}
          aria-describedby={justificationError ? 'override-justification-error' : undefined}
        />
      </FormField>
      <p className="text-xs text-foreground-muted mt-1">
        {justification.trim().length}/{MIN_JUSTIFICATION_LENGTH} characters minimum
      </p>
      <div className="flex items-center justify-end gap-3 mt-6">
        <Button variant="secondary" size="sm" onClick={handleBack}>
          Back
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={handleOverrideNext}
          disabled={justification.trim().length < MIN_JUSTIFICATION_LENGTH}
        >
          Continue
        </Button>
      </div>
    </>
  );

  const renderConfirm = () => {
    const config = selectedAction ? DECISION_TYPES[selectedAction] : null;
    if (!config) return null;

    return (
      <>
        <p className="text-sm text-foreground-muted mb-4">{config.confirmMessage}</p>
        {selectedAction === 'override' && justification.trim() && (
          <div className="bg-gray-50 border border-border rounded p-3 mb-4">
            <p className="text-xs text-foreground-muted mb-1">Justification:</p>
            <p className="text-sm text-foreground">{justification.trim()}</p>
          </div>
        )}
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={handleBack} disabled={loading}>
            Back
          </Button>
          <Button
            variant={selectedAction === 'reject' ? 'danger' : 'primary'}
            size="sm"
            onClick={handleConfirm}
            loading={loading}
          >
            {loading ? 'Submitting…' : `Confirm ${config.label}`}
          </Button>
        </div>
      </>
    );
  };

  const titleMap = {
    details: 'Exception Details',
    override: 'Override Justification',
    confirm: selectedAction ? DECISION_TYPES[selectedAction].confirmTitle : 'Confirm',
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={titleMap[step]} size="md">
      {step === 'details' && renderDetails()}
      {step === 'override' && renderOverride()}
      {step === 'confirm' && renderConfirm()}
    </Modal>
  );
}

ExceptionDecisionModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  exception: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    employeeId: PropTypes.string,
    course: PropTypes.string,
    reason: PropTypes.string,
    confidence: PropTypes.number,
    slaDeadline: PropTypes.string,
    createdAt: PropTypes.string,
    status: PropTypes.string,
  }),
  onDecision: PropTypes.func.isRequired,
};

export default ExceptionDecisionModal;
