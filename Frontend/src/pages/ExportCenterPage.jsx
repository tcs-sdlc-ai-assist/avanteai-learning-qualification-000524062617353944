import { useState, useCallback } from 'react';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import ExportForm from '../components/export/ExportForm';
import { useToast } from '../components/common/ToastProvider';
import { exportData } from '../services/exportService';

export default function ExportCenterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { addToast } = useToast();

  const handleExport = useCallback(
    async (filters) => {
      setLoading(true);
      setError(null);

      try {
        const response = await exportData(filters);
        const blob = new Blob([response.data], {
          type: filters.format === 'csv' ? 'text/csv' : 'application/json',
        });

        const url = URL.createObjectURL(blob);
        const dateStr = new Date().toISOString().slice(0, 10);
        const filename = `avante-export-${dateStr}.${filters.format}`;

        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();

        // Clean up
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);

        addToast({ type: 'success', message: 'Export downloaded successfully' });
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || 'Export failed. Please try again.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [addToast]
  );

  return (
    <div className="space-y-6">
      <h1>Export Center</h1>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      <Card title="Export Data">
        <ExportForm onExport={handleExport} loading={loading} />
      </Card>
    </div>
  );
}
