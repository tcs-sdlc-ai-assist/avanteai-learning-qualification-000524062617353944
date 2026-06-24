import PropTypes from 'prop-types';
import clsx from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';
import Card from '../common/Card';

function StatCard({ label, value, trend, icon }) {
  const isPositive = trend >= 0;

  return (
    <Card className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-3xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        <p className="mt-1 text-sm text-foreground-muted">{label}</p>
        {trend != null && (
          <div
            className={clsx(
              'mt-2 inline-flex items-center gap-1 text-xs font-medium',
              isPositive ? 'text-emerald-600' : 'text-red-600'
            )}
          >
            {isPositive ? (
              <TrendingUp size={14} aria-hidden="true" />
            ) : (
              <TrendingDown size={14} aria-hidden="true" />
            )}
            <span>
              {isPositive ? '+' : ''}
              {trend}%
            </span>
          </div>
        )}
      </div>
      {icon && (
        <div className="shrink-0 text-foreground-muted">{icon}</div>
      )}
    </Card>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  trend: PropTypes.number,
  icon: PropTypes.element,
};

export default StatCard;
