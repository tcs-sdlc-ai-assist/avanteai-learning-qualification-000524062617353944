import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import FormField from '../common/FormField';
import Button from '../common/Button';

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Validated', label: 'Validated' },
  { value: 'Exception', label: 'Exception' },
];

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
];

/**
 * Validate the export form fields.
 * At least one filter is required and format is required.
 * @param {{ startDate: string, endDate: string, programId: string, status: string, format: string }} values
 * @returns {Record<string, string>}
 */
function validate(values) {
  const errors = {};
  const hasFilter = values.startDate || values.endDate || values.programId.trim() || values.status;
  if (!hasFilter) {
    errors.startDate = 'At least one filter is required';
  }
  if (!values.format) {
    errors.format = 'Export format is required';
  }
  if (values.startDate && values.endDate && values.startDate > values.endDate) {
    errors.endDate = 'End date must be after start date';
  }
  return errors;
}

function ExportForm({ onExport, loading = false }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [programId, setProgramId] = useState('');
  const [status, setStatus] = useState('');
  const [format, setFormat] = useState('csv');
  const [errors, setErrors] = useState({});

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const values = { startDate, endDate, programId, status, format };
      const validationErrors = validate(values);
      setErrors(validationErrors);
      if (Object.keys(validationErrors).length > 0) return;

      const filters = { format };
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;
      if (programId.trim()) filters.programId = programId.trim();
      if (status) filters.status = status;

      onExport(filters);
    },
    [startDate, endDate, programId, status, format, onExport]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Start Date */}
        <FormField
          label="Start Date"
          id="export-start-date"
          error={errors.startDate}
        >
          <input
            id="export-start-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-border rounded bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </FormField>

        {/* End Date */}
        <FormField
          label="End Date"
          id="export-end-date"
          error={errors.endDate}
        >
          <input
            id="export-end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full border border-border rounded bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </FormField>

        {/* Program ID */}
        <FormField
          label="Program ID"
          id="export-program-id"
        >
          <input
            id="export-program-id"
            type="text"
            placeholder="e.g. PRG-001"
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            className="w-full border border-border rounded bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </FormField>

        {/* Status */}
        <FormField
          label="Status"
          id="export-status"
        >
          <select
            id="export-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border border-border rounded bg-white px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      {/* Format */}
      <FormField
        label="Format"
        id="export-format"
        required
        error={errors.format}
      >
        <div className="flex items-center gap-6 pt-1">
          {FORMAT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer"
            >
              <input
                type="radio"
                name="export-format"
                value={opt.value}
                checked={format === opt.value}
                onChange={(e) => setFormat(e.target.value)}
                className="h-4 w-4 text-primary-600 border-border focus:ring-2 focus:ring-primary-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </FormField>

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={loading}
        >
          Export
        </Button>
      </div>
    </form>
  );
}

ExportForm.propTypes = {
  onExport: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default ExportForm;
