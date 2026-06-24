import { useState, useCallback } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FileDropZone from '../components/upload/FileDropZone';
import ParsedPreviewTable from '../components/upload/ParsedPreviewTable';
import { uploadEvidence, validateEvidence } from '../services/evidenceService';

const STEPS = {
  SELECT: 1,
  UPLOADING: 2,
  PREVIEW: 3,
  VALIDATING: 4,
  DONE: 5,
};

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(STEPS.SELECT);
  const [uploadId, setUploadId] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileAccepted = useCallback((accepted) => {
    setFile(accepted);
    setError('');
    setStep(STEPS.SELECT);
    setPreviewData([]);
    setValidationResult(null);
    setUploadId(null);
  }, []);

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setError('');
    setStep(STEPS.UPLOADING);
    try {
      const response = await uploadEvidence(file);
      const result = response.data;
      setUploadId(result.uploadId);
      setPreviewData(result.records || []);
      setStep(STEPS.PREVIEW);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Upload failed. Please try again.';
      setError(message);
      setStep(STEPS.SELECT);
    }
  }, [file]);

  const handleValidate = useCallback(async () => {
    if (!uploadId) return;
    setError('');
    setStep(STEPS.VALIDATING);
    try {
      const response = await validateEvidence(uploadId);
      setValidationResult(response.data);
      setStep(STEPS.DONE);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Validation failed. Please try again.';
      setError(message);
      setStep(STEPS.PREVIEW);
    }
  }, [uploadId]);

  const handleDismissError = useCallback(() => {
    setError('');
  }, []);

  const isUploading = step === STEPS.UPLOADING;
  const isValidating = step === STEPS.VALIDATING;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Upload Evidence</h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Upload a CSV or Excel file containing training evidence records.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 text-xs text-foreground-muted">
        <span
          className={step >= STEPS.SELECT ? 'font-medium text-foreground' : ''}
        >
          1. Select file
        </span>
        <span aria-hidden="true">→</span>
        <span
          className={step >= STEPS.UPLOADING ? 'font-medium text-foreground' : ''}
        >
          2. Upload
        </span>
        <span aria-hidden="true">→</span>
        <span
          className={step >= STEPS.PREVIEW ? 'font-medium text-foreground' : ''}
        >
          3. Preview
        </span>
        <span aria-hidden="true">→</span>
        <span
          className={step >= STEPS.DONE ? 'font-medium text-foreground' : ''}
        >
          4. Validate
        </span>
      </div>

      {error && (
        <Alert variant="error" message={error} onDismiss={handleDismissError} />
      )}

      {/* Step 1: File selection */}
      <Card title="Select File">
        <FileDropZone
          onFileAccepted={handleFileAccepted}
          disabled={isUploading || isValidating}
        />

        {file && step === STEPS.SELECT && (
          <div className="mt-4 flex justify-end">
            <Button variant="primary" onClick={handleUpload}>
              Upload
            </Button>
          </div>
        )}
      </Card>

      {/* Step 2: Uploading */}
      {isUploading && (
        <Card>
          <div className="flex items-center justify-center gap-3 py-8">
            <LoadingSpinner size="md" />
            <p className="text-sm text-foreground-muted">
              Uploading and parsing file…
            </p>
          </div>
        </Card>
      )}

      {/* Step 3: Preview */}
      {step >= STEPS.PREVIEW && previewData.length > 0 && (
        <Card title="Parsed Records Preview">
          <ParsedPreviewTable data={previewData} loading={false} />

          {step === STEPS.PREVIEW && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="primary"
                onClick={handleValidate}
                loading={isValidating}
              >
                Validate Records
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Step 4: Validating */}
      {isValidating && (
        <Card>
          <div className="flex items-center justify-center gap-3 py-8">
            <LoadingSpinner size="md" />
            <p className="text-sm text-foreground-muted">
              Validating records…
            </p>
          </div>
        </Card>
      )}

      {/* Step 5: Validation results */}
      {step === STEPS.DONE && validationResult && (
        <Card title="Validation Results">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-md border border-border p-4 text-center">
              <p className="text-2xl font-semibold text-foreground">
                {validationResult.totalRecords ?? 0}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">Total Records</p>
            </div>
            <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-4 text-center">
              <p className="text-2xl font-semibold text-emerald-700">
                {validationResult.validatedCount ?? 0}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">Validated</p>
            </div>
            <div className="rounded-md border border-red-200 bg-red-50/50 p-4 text-center">
              <p className="text-2xl font-semibold text-red-700">
                {validationResult.exceptionCount ?? 0}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">Exceptions</p>
            </div>
          </div>

          {validationResult.exceptionCount > 0 && (
            <Alert
              variant="warning"
              message={`${validationResult.exceptionCount} record(s) flagged as exceptions. Review them in the Evidence Review page.`}
              className="mt-4"
            />
          )}

          {validationResult.exceptionCount === 0 && (
            <Alert
              variant="success"
              message="All records validated successfully."
              className="mt-4"
            />
          )}
        </Card>
      )}
    </div>
  );
}
