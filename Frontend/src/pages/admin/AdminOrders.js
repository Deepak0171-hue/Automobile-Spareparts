import { useState, useEffect } from 'react';
import { orderService } from '../../services';
import AdminLayout from '../../components/AdminLayout';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertMessage from '../../components/AlertMessage';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    orderService.getOrders()
      .then(({ data }) => setOrders(data.results || data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await orderService.updateStatus(id, status);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    }
  };

  return (
    <AdminLayout>
      <h2 className="mb-4">Manage Orders</h2>
      <AlertMessage message={error} />
      {loading ? <LoadingSpinner /> : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.order_number}</td>
                  <td>{o.user_name}</td>
                  <td>₹{o.total}</td>
                  <td><OrderStatusBadge status={o.status} /></td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>
                    <select className="form-select form-select-sm" value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}>
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
