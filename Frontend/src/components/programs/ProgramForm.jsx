import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import FormField from '../common/FormField';
import Button from '../common/Button';

const STATUS_OPTIONS = ['Active', 'Inactive', 'Archived'];

function validate(values, isEdit) {
  const errors = {};
  if (!values.name || !values.name.trim()) {
    errors.name = 'Name is required.';
  } else if (values.name.trim().length > 200) {
    errors.name = 'Name must be 200 characters or fewer.';
  }
  if (!values.targetAudience || !values.targetAudience.trim()) {
    errors.targetAudience = 'Target Audience is required.';
  }
  if (isEdit && !values.status) {
    errors.status = 'Status is required.';
  }
  return errors;
}

function ProgramForm({ initialData, onSubmit, onCancel, loading }) {
  const isEdit = initialData != null;

  const [values, setValues] = useState({
    name: initialData?.name || '',
    targetAudience: initialData?.targetAudience || '',
    dueDate: initialData?.dueDate
      ? initialData.dueDate.substring(0, 10)
      : '',
    status: initialData?.status || 'Active',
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
      const validationErrors = validate(values, isEdit);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
      const payload = {
        name: values.name.trim(),
        targetAudience: values.targetAudience.trim(),
        dueDate: values.dueDate || null,
      };
      if (isEdit) {
        payload.status = values.status;
      }
      onSubmit(payload);
    },
    [values, isEdit, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        label="Name"
        id="program-name"
        required
        error={errors.name}
      >
        <input
          id="program-name"
          type="text"
          maxLength={200}
          value={values.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-required="true"
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? 'program-name-error' : undefined}
        />
      </FormField>

      <FormField
        label="Target Audience"
        id="program-target-audience"
        required
        error={errors.targetAudience}
      >
        <input
          id="program-target-audience"
          type="text"
          value={values.targetAudience}
          onChange={(e) => handleChange('targetAudience', e.target.value)}
          className="w-full border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-required="true"
          aria-invalid={errors.targetAudience ? 'true' : undefined}
          aria-describedby={
            errors.targetAudience
              ? 'program-target-audience-error'
              : undefined
          }
        />
      </FormField>

      <FormField label="Due Date" id="program-due-date">
        <input
          id="program-due-date"
          type="date"
          value={values.dueDate}
          onChange={(e) => handleChange('dueDate', e.target.value)}
          className="w-full border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </FormField>

      {isEdit && (
        <FormField
          label="Status"
          id="program-status"
          error={errors.status}
        >
          <select
            id="program-status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full border border-border rounded bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </FormField>
      )}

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
          {isEdit ? 'Update Program' : 'Create Program'}
        </Button>
      </div>
    </form>
  );
}

ProgramForm.propTypes = {
  initialData: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default ProgramForm;
