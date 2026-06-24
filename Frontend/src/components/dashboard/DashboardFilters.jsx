import PropTypes from 'prop-types';

function DashboardFilters({ filters, onChange, programs }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const handleReset = () => {
    onChange({ startDate: '', endDate: '', programId: '' });
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-end gap-4">
      <div className="flex-1 min-w-0">
        <label
          htmlFor="filter-start-date"
          className="block text-xs font-medium text-foreground-muted mb-1"
        >
          Start Date
        </label>
        <input
          id="filter-start-date"
          type="date"
          value={filters.startDate || ''}
          onChange={(e) => handleChange('startDate', e.target.value)}
          className="w-full"
        />
      </div>

      <div className="flex-1 min-w-0">
        <label
          htmlFor="filter-end-date"
          className="block text-xs font-medium text-foreground-muted mb-1"
        >
          End Date
        </label>
        <input
          id="filter-end-date"
          type="date"
          value={filters.endDate || ''}
          onChange={(e) => handleChange('endDate', e.target.value)}
          className="w-full"
        />
      </div>

      <div className="flex-1 min-w-0">
        <label
          htmlFor="filter-program"
          className="block text-xs font-medium text-foreground-muted mb-1"
        >
          Program
        </label>
        <select
          id="filter-program"
          value={filters.programId || ''}
          onChange={(e) => handleChange('programId', e.target.value)}
          className="w-full"
        >
          <option value="">All Programs</option>
          {programs.map((prog) => (
            <option key={prog.id} value={prog.id}>
              {prog.name}
            </option>
          ))}
        </select>
      </div>

      <div className="shrink-0">
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium text-foreground-muted border border-border rounded hover:bg-surface-raised transition-colors duration-150"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

DashboardFilters.propTypes = {
  filters: PropTypes.shape({
    startDate: PropTypes.string,
    endDate: PropTypes.string,
    programId: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  programs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default DashboardFilters;
