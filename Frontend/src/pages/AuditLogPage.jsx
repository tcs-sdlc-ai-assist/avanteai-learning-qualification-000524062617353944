import { useState, useEffect, useCallback, useRef } from 'react';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import AuditLogTable from '../components/audit/AuditLogTable';
import { getAuditLogs } from '../services/auditService';

const ACTION_OPTIONS = ['All', 'Create', 'Update', 'Delete'];
const ENTITY_OPTIONS = ['All', 'Evidence', 'Exception', 'Program', 'Policy'];
const DEBOUNCE_MS = 300;

const inputClass =
  'border border-border rounded bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500';

export default function AuditLogPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  // Filter state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [user, setUser] = useState('');
  const [action, setAction] = useState('All');
  const [entity, setEntity] = useState('All');

  const debounceRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchLogs = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAuditLogs(params);
      if (!isMountedRef.current) return;
      const result = response.data;
      setData(result.items || result.data || []);
      setTotalCount(result.totalCount ?? result.total ?? 0);
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err.response?.data?.message || err.message || 'Failed to load audit logs');
      setData([]);
      setTotalCount(0);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const buildParams = useCallback(() => {
    const params = { page, pageSize };
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (user.trim()) params.user = user.trim();
    if (action !== 'All') params.action = action;
    if (entity !== 'All') params.entity = entity;
    if (sortKey) {
      params.sortBy = sortKey;
      params.sortDir = sortDir;
    }
    return params;
  }, [page, pageSize, startDate, endDate, user, action, entity, sortKey, sortDir]);

  // Fetch on mount and when page/pageSize/sort change (immediate)
  useEffect(() => {
    fetchLogs(buildParams());
  }, [page, pageSize, sortKey, sortDir]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced fetch on filter changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchLogs({ ...buildParams(), page: 1 });
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [startDate, endDate, user, action, entity]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePageChange = useCallback((newPage, newPageSize) => {
    setPage(newPage);
    setPageSize(newPageSize);
  }, []);

  const handleSort = useCallback((key, dir) => {
    setSortKey(key);
    setSortDir(dir);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <h1>Audit Log</h1>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Start Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="filter-start-date"
              className="block text-sm font-medium text-foreground"
            >
              Start Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="filter-end-date"
              className="block text-sm font-medium text-foreground"
            >
              End Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* User */}
          <div className="space-y-1.5">
            <label
              htmlFor="filter-user"
              className="block text-sm font-medium text-foreground"
            >
              User
            </label>
            <input
              id="filter-user"
              type="text"
              placeholder="Filter by user…"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Action */}
          <div className="space-y-1.5">
            <label
              htmlFor="filter-action"
              className="block text-sm font-medium text-foreground"
            >
              Action
            </label>
            <select
              id="filter-action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className={inputClass}
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Entity */}
          <div className="space-y-1.5">
            <label
              htmlFor="filter-entity"
              className="block text-sm font-medium text-foreground"
            >
              Entity
            </label>
            <select
              id="filter-entity"
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              className={inputClass}
            >
              {ENTITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Table */}
      <Card>
        <AuditLogTable
          data={data}
          loading={loading}
          totalCount={totalCount}
          page={page}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onSort={handleSort}
        />
      </Card>
    </div>
  );
}
