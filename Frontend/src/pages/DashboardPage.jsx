import { useState, useEffect, useCallback } from 'react';
import {
  FileCheck,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import { getComplianceStats, getExceptionPatterns } from '../services/analyticsService';
import Card from '../components/common/Card';
import Skeleton from '../components/common/Skeleton';
import Alert from '../components/common/Alert';
import StatCard from '../components/dashboard/StatCard';
import ComplianceChart from '../components/dashboard/ComplianceChart';
import ExceptionBarChart from '../components/dashboard/ExceptionBarChart';
import TrendChart from '../components/dashboard/TrendChart';
import OverdueTable from '../components/dashboard/OverdueTable';
import DashboardFilters from '../components/dashboard/DashboardFilters';

function StatCardSkeleton() {
  return (
    <Card>
      <Skeleton width="40%" height={32} className="mb-2" />
      <Skeleton width="60%" height={16} className="mb-2" />
      <Skeleton width="30%" height={14} />
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <Card>
      <Skeleton width="40%" height={20} className="mb-4" />
      <Skeleton width="100%" height={240} />
    </Card>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [exceptions, setExceptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    programId: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, exceptionsRes] = await Promise.all([
        getComplianceStats(),
        getExceptionPatterns(),
      ]);
      setStats(statsRes.data);
      setExceptions(exceptionsRes.data);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load dashboard data. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalEvidence = stats?.totalEvidence ?? 0;
  const validated = stats?.validated ?? 0;
  const exceptionCount = stats?.exceptions ?? 0;
  const complianceRate = stats?.complianceRate ?? 0;

  const complianceChartData = [
    { name: 'Validated', value: validated, color: '#10b981' },
    { name: 'Exception', value: exceptionCount, color: '#ef4444' },
    { name: 'Pending', value: stats?.pending ?? 0, color: '#f59e0b' },
  ];

  const exceptionBarData = exceptions?.byStatus ?? [];
  const trendData = stats?.trend ?? [];
  const overdueItems = exceptions?.overdueItems ?? [];
  const programs = stats?.programs ?? [];

  if (error) {
    return (
      <div className="space-y-6">
        <h1>Dashboard</h1>
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError('')}
        />
        <button
          type="button"
          onClick={fetchData}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded hover:bg-primary-700 transition-colors duration-150"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1>Dashboard</h1>
      </div>

      {/* Filters */}
      <DashboardFilters
        filters={filters}
        onChange={setFilters}
        programs={programs}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              label="Total Evidence"
              value={totalEvidence}
              trend={stats?.totalEvidenceTrend ?? null}
              icon={<FileCheck size={24} aria-hidden="true" />}
            />
            <StatCard
              label="Validated"
              value={validated}
              trend={stats?.validatedTrend ?? null}
              icon={<CheckCircle size={24} aria-hidden="true" />}
            />
            <StatCard
              label="Exceptions"
              value={exceptionCount}
              trend={stats?.exceptionsTrend ?? null}
              icon={<AlertTriangle size={24} aria-hidden="true" />}
            />
            <StatCard
              label="Compliance Rate"
              value={`${complianceRate}%`}
              trend={stats?.complianceRateTrend ?? null}
              icon={<TrendingUp size={24} aria-hidden="true" />}
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <Card title="Compliance Breakdown">
              <ComplianceChart data={complianceChartData} />
            </Card>
            <Card title="Exceptions by Status">
              <ExceptionBarChart data={exceptionBarData} />
            </Card>
          </>
        )}
      </div>

      {/* Trend chart */}
      {loading ? (
        <ChartSkeleton />
      ) : (
        <Card title="Compliance Trend">
          <TrendChart data={trendData} />
        </Card>
      )}

      {/* Overdue table */}
      <Card title="Overdue Items">
        <OverdueTable data={overdueItems} loading={loading} />
      </Card>
    </div>
  );
}

DashboardPage.propTypes = {};
