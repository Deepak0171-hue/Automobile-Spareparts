import { Link, Outlet } from 'react-router-dom';

const AdminLayout = ({ children }) => (
  <div className="container-fluid">
    <div className="row">
      <div className="col-md-2 admin-sidebar p-3">
        <h5 className="text-white mb-4">Admin Panel</h5>
        <nav className="nav flex-column">
          <Link to="/admin" className="nav-link">Dashboard</Link>
          <Link to="/admin/products" className="nav-link">Products</Link>
          <Link to="/admin/orders" className="nav-link">Orders</Link>
          <Link to="/admin/users" className="nav-link">Users</Link>
          <Link to="/admin/inventory" className="nav-link">Inventory</Link>
        </nav>
      </div>
      <div className="col-md-10 p-4">{children}</div>
    </div>
  </div>
);

export default AdminLayout;
