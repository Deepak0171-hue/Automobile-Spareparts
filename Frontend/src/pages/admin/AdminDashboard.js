import { useState, useEffect } from 'react';
import { dashboardService } from '../../services';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import OrderStatusBadge from '../../components/OrderStatusBadge';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats()
      .then(({ data: d }) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

  const { stats, recent_orders, low_stock_products } = data;

  return (
    <AdminLayout>
      <h2 className="mb-4">Dashboard</h2>

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Products', value: stats.total_products, cls: '' },
          { label: 'Total Orders', value: stats.total_orders, cls: 'success' },
          { label: 'Total Users', value: stats.total_users, cls: '' },
          { label: 'Revenue', value: `₹${stats.total_revenue}`, cls: 'success' },
          { label: 'Pending Orders', value: stats.pending_orders, cls: 'warning' },
          { label: 'Low Stock', value: stats.low_stock, cls: 'warning' },
          { label: 'Out of Stock', value: stats.out_of_stock, cls: 'danger' },
        ].map((s) => (
          <div key={s.label} className="col-6 col-md-4 col-lg-3">
            <div className={`card stat-card ${s.cls} p-3`}>
              <small className="text-muted">{s.label}</small>
              <h4 className="mb-0">{s.value}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        <div className="col-md-7">
          <div className="card">
            <div className="card-header"><h5 className="mb-0">Recent Orders</h5></div>
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recent_orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.order_number}</td>
                      <td>{o.user}</td>
                      <td>₹{o.total}</td>
                      <td><OrderStatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-md-5">
          <div className="card">
            <div className="card-header"><h5 className="mb-0">Low Stock Alert</h5></div>
            <div className="card-body p-0">
              <table className="table table-sm mb-0">
                <thead><tr><th>Product</th><th>SKU</th><th>Stock</th></tr></thead>
                <tbody>
                  {low_stock_products.map((p) => (
                    <tr key={p.id} className={p.stock === 0 ? 'table-danger' : 'table-warning'}>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
