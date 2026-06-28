import { useState, useEffect } from 'react';
import { productService } from '../../services';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertMessage from '../../components/AlertMessage';

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = () => {
    productService.getProducts({ page_size: 200, ordering: 'stock' })
      .then(({ data }) => setProducts(data.results || data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStock = async (slug, stock) => {
    try {
      await productService.updateProduct(slug, { stock: parseInt(stock) });
      setMessage('Stock updated');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    }
  };

  const lowStock = products.filter((p) => p.stock <= 5);
  const outOfStock = products.filter((p) => p.stock === 0);

  return (
    <AdminLayout>
      <h2 className="mb-4">Inventory Management</h2>
      <AlertMessage type="success" message={message} onClose={() => setMessage(null)} />
      <AlertMessage message={error} />

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card stat-card p-3"><small className="text-muted">Total SKUs</small><h4>{products.length}</h4></div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card warning p-3"><small className="text-muted">Low Stock</small><h4>{lowStock.length}</h4></div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card danger p-3"><small className="text-muted">Out of Stock</small><h4>{outOfStock.length}</h4></div>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Current Stock</th><th>Update Stock</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={p.stock === 0 ? 'table-danger' : p.stock <= 5 ? 'table-warning' : ''}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.category_name}</td>
                  <td className="fw-bold">{p.stock}</td>
                  <td>
                    <form className="d-flex gap-2" onSubmit={(e) => { e.preventDefault(); updateStock(p.slug, e.target.stock.value); }}>
                      <input type="number" name="stock" className="form-control form-control-sm" style={{ width: 80 }} defaultValue={p.stock} min="0" />
                      <button type="submit" className="btn btn-sm btn-primary">Update</button>
                    </form>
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

export default AdminInventory;
