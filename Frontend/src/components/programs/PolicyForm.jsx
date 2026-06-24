import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import FormField from '../common/FormField';
import Button from '../common/Button';

function validate(values) {
  const errors = {};
  if (values.minScore === '' || values.minScore == null) {
    errors.minScore = 'Min Score is required.';
  } else {
    const num = Number(values.minScore);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      errors.minScore = 'Min Score must be between 0 and 100.';
    }
  }
  return errors;
}

function PolicyForm({ initialData, programId, onSubmit, onCancel, loading }) {
  const isEdit = initialData != null;

  const [values, setValues] = useState({
    minScore: initialData?.minScore ?? '',
    retakeAllowed: initialData?.retakeAllowed ?? false,
    exemptions: initialData?.exemptions ?? '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = useCallback((field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const validationErrors = validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
      const payload = {
        programId,
        minScore: Number(values.minScore),
        retakeAllowed: values.retakeAllowed,
        exemptions: values.exemptions.trim() || null,
      };
      onSubmit(payload);
    },
    [values, programId, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        label="Min Score"
        id="policy-min-score"
        required
        error={errors.minScore}
      >
        <input
          id="policy-min-score"
          type="number"
          min={0}
          max={100}
          value={values.minScore}
          onChange={(e) => handleChange('minScore', e.target.value)}
          className="w-full border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-required="true"
          aria-invalid={errors.minScore ? 'true' : undefined}
          aria-describedby={
            errors.minScore ? 'policy-min-score-error' : undefined
          }
        />
      </FormField>

      <FormField label="Retake Allowed" id="policy-retake-allowed">
        <label
          htmlFor="policy-retake-allowed"
          className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer"
        >
          <input
            id="policy-retake-allowed"
            type="checkbox"
            checked={values.retakeAllowed}
            onChange={(e) => handleChange('retakeAllowed', e.target.checked)}
            className="h-4 w-4 rounded border-border text-primary-600 focus:ring-2 focus:ring-primary-500"
          />
          Allow retakes
        </label>
      </FormField>

      <FormField label="Exemptions" id="policy-exemptions">
        <textarea
          id="policy-exemptions"
          rows={3}
          value={values.exemptions}
          onChange={(e) => handleChange('exemptions', e.target.value)}
          className="w-full border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 resize-y"
          placeholder="Enter any exemptions…"
        />
      </FormField>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="secondary"
          type="button"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {isEdit ? 'Update Policy' : 'Create Policy'}
        </Button>
      </div>
    </form>
  );
}

PolicyForm.propTypes = {
  initialData: PropTypes.object,
  programId: PropTypes.string,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default PolicyForm;
