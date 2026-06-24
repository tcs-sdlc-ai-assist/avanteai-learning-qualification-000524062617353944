import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const sizeMap = {
  sm: 16,
  md: 24,
  lg: 36,
};

function LoadingSpinner({ size = 'md', className }) {
  return (
    <Loader2
      size={sizeMap[size]}
      className={clsx('animate-spin text-current', className)}
      aria-hidden="true"
    />
  );
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};

export default LoadingSpinner;
