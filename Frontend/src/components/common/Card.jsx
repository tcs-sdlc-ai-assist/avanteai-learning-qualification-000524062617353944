import PropTypes from 'prop-types';
import clsx from 'clsx';

function Card({ title, children, className, ...rest }) {
  return (
    <div
      className={clsx(
        'bg-white border border-border rounded-md p-6',
        className
      )}
      {...rest}
    >
      {title && (
        <h3 className="text-lg font-medium text-foreground mb-4">{title}</h3>
      )}
      {children}
    </div>
  );
}

Card.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default Card;
