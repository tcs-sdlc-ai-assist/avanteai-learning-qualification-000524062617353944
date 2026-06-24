import PropTypes from 'prop-types';
import clsx from 'clsx';

function Skeleton({ width, height, className }) {
  return (
    <div
      className={clsx('bg-gray-200 animate-pulse rounded', className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

Skeleton.propTypes = {
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
};

export default Skeleton;
