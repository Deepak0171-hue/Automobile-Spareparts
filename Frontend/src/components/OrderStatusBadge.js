import { Link } from 'react-router-dom';

const OrderStatusBadge = ({ status }) => (
  <span className={`order-status status-${status}`}>
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

export default OrderStatusBadge;
