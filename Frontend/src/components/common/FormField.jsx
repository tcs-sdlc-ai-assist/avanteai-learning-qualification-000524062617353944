import PropTypes from 'prop-types';
import clsx from 'clsx';

function FormField({ label, id, required = false, error, children, className }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="text-red-600 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div
        data-field-wrapper=""
        {...(required ? { 'aria-required': 'true' } : {})}
        {...(error ? { 'aria-invalid': 'true', 'aria-describedby': errorId } : {})}
      >
        {children}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  required: PropTypes.bool,
  error: PropTypes.string,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export default FormField;
