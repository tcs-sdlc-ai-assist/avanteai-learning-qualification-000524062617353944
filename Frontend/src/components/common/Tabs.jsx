import PropTypes from 'prop-types';
import clsx from 'clsx';

function Tabs({ tabs, activeTab, onChange, children, className }) {
  return (
    <div className={className}>
      <div role="tablist" className="flex border-b border-border">
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.key)}
              className={clsx(
                'px-4 py-2.5 text-sm transition-colors duration-150 -mb-px',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                isActive
                  ? 'font-medium text-primary-600 border-b-2 border-primary-600'
                  : 'text-foreground-muted hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-4">
        {children}
      </div>
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default Tabs;
