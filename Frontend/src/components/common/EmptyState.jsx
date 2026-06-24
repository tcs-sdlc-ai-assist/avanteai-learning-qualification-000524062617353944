import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Inbox } from 'lucide-react';
import Button from './Button';

function EmptyState({ icon: Icon = Inbox, message, actionLabel, onAction, className }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className
      )}
    >
      <Icon
        size={40}
        strokeWidth={1.5}
        className="text-foreground-muted mb-4"
        aria-hidden="true"
      />
      <p className="text-sm text-foreground-muted">{message}</p>
      {actionLabel && onAction && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onAction}
          className="mt-4"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.elementType,
  message: PropTypes.string.isRequired,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  className: PropTypes.string,
};

export default EmptyState;
