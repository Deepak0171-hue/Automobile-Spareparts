import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { orderService } from '../services';
import OrderStatusBadge from '../components/OrderStatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const location = useLocation();
  const [message] = useState(location.state?.message);

  useEffect(() => {
    orderService.getOrders()
      .then(({ data }) => setOrders(data.results || data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">My Orders</h2>
      <AlertMessage type="success" message={message} />

      {orders.length === 0 ? (
        <p className="text-muted text-center py-5">No orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="card mb-3">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <h6 className="mb-1">{order.order_number}</h6>
                  <small className="text-muted">{new Date(order.created_at).toLocaleDateString()}</small>
                </div>
                <OrderStatusBadge status={order.status} />
                <strong>₹{order.total}</strong>
                <button className="btn btn-sm btn-outline-primary"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                  {expanded === order.id ? 'Hide' : 'Details'}
                </button>
              </div>

              {expanded === order.id && (
                <div className="mt-3 border-top pt-3">
                  <table className="table table-sm">
                    <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                    <tbody>
                      {order.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product_name}</td>
                          <td>{item.quantity}</td>
                          <td>₹{item.unit_price}</td>
                          <td>₹{item.subtotal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="row">
                    <div className="col-md-6">
                      <p className="mb-1"><strong>Shipping:</strong> {order.shipping_address}, {order.shipping_city}</p>
                      <p className="mb-1"><strong>Payment:</strong> {order.payment?.method?.toUpperCase()} — {order.payment?.status}</p>
                    </div>
                    <div className="col-md-6 text-md-end">
                      <p className="mb-0">Subtotal: ₹{order.subtotal}</p>
                      <p className="mb-0">Shipping: ₹{order.shipping_cost}</p>
                      <p className="mb-0">Tax: ₹{order.tax}</p>
                      <p className="fw-bold">Total: ₹{order.total}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;
