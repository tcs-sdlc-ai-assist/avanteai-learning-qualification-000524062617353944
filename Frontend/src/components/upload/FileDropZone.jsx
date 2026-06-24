import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useDropzone } from 'react-dropzone';
import clsx from 'clsx';
import { Upload, File, X } from 'lucide-react';

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function FileDropZone({ onFileAccepted, accept, disabled = false }) {
  const [file, setFile] = useState(null);
  const [rejectionMessage, setRejectionMessage] = useState('');

  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      setRejectionMessage('');
      if (fileRejections.length > 0) {
        const firstError = fileRejections[0].errors[0];
        setRejectionMessage(
          firstError.code === 'file-invalid-type'
            ? 'Invalid file type. Please upload a CSV or Excel file.'
            : firstError.message
        );
        setFile(null);
        return;
      }
      if (acceptedFiles.length > 0) {
        const accepted = acceptedFiles[0];
        setFile(accepted);
        if (onFileAccepted) {
          onFileAccepted(accepted);
        }
      }
    },
    [onFileAccepted]
  );

  const handleRemove = useCallback(
    (e) => {
      e.stopPropagation();
      setFile(null);
      setRejectionMessage('');
      if (onFileAccepted) {
        onFileAccepted(null);
      }
    },
    [onFileAccepted]
  );

  const defaultAccept = accept || {
    'text/csv': ['.csv'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: defaultAccept,
    disabled,
    multiple: false,
  });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={clsx(
          'flex flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-10 transition-colors duration-150 cursor-pointer',
          isDragActive && 'border-primary-500 bg-primary-50',
          !isDragActive && !file && 'border-border hover:border-gray-400',
          file && 'border-emerald-400 bg-emerald-50/30',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />

        {!file && (
          <>
            <Upload
              size={32}
              strokeWidth={1.5}
              className={clsx(
                'mb-3',
                isDragActive ? 'text-primary-500' : 'text-foreground-muted'
              )}
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-foreground">
              {isDragActive
                ? 'Drop the file here…'
                : 'Drag & drop a CSV or Excel file'}
            </p>
            <p className="mt-1 text-xs text-foreground-muted">
              or click to browse
            </p>
          </>
        )}

        {file && (
          <div className="flex items-center gap-3">
            <File
              size={24}
              strokeWidth={1.5}
              className="text-emerald-600 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {file.name}
              </p>
              <p className="text-xs text-foreground-muted">
                {formatFileSize(file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="shrink-0 p-1 rounded hover:bg-gray-100 transition-colors duration-150"
              aria-label="Remove file"
            >
              <X size={16} className="text-foreground-muted" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {rejectionMessage && (
        <p className="text-sm text-red-600" role="alert">
          {rejectionMessage}
        </p>
      )}
    </div>
  );
}

FileDropZone.propTypes = {
  onFileAccepted: PropTypes.func.isRequired,
  accept: PropTypes.object,
  disabled: PropTypes.bool,
};

export default FileDropZone;
