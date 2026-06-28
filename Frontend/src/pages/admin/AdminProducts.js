import { useState, useEffect } from 'react';
import { productService, categoryService, brandService } from '../../services';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertMessage from '../../components/AlertMessage';

const emptyProduct = {
  name: '', slug: '', sku: '', description: '', category_id: '', brand_id: '',
  price: '', discount_price: '', stock: 0, vehicle_make: '', vehicle_model: '', vehicle_year: '',
  is_active: true, is_featured: false,
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyProduct);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [p, c, b] = await Promise.all([
        productService.getProducts({ page_size: 100 }),
        categoryService.getCategories(),
        brandService.getBrands(),
      ]);
      setProducts(p.data.results || p.data);
      setCategories(c.data.results || c.data);
      setBrands(b.data.results || b.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = { ...form, category_id: parseInt(form.category_id), brand_id: form.brand_id ? parseInt(form.brand_id) : null };
    if (!payload.slug) payload.slug = payload.sku.toLowerCase().replace(/\s/g, '-');
    try {
      if (editing) {
        await productService.updateProduct(editing, payload);
        setMessage('Product updated!');
      } else {
        await productService.createProduct(payload);
        setMessage('Product created!');
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyProduct);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name, slug: product.slug, sku: product.sku, description: product.description || '',
      category_id: product.category, brand_id: product.brand || '',
      price: product.price, discount_price: product.discount_price || '',
      stock: product.stock, vehicle_make: product.vehicle_make || '',
      vehicle_model: product.vehicle_model || '', vehicle_year: product.vehicle_year || '',
      is_active: product.is_active !== false, is_featured: product.is_featured || false,
    });
    setEditing(product.slug);
    setShowForm(true);
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productService.deleteProduct(slug);
      setMessage('Product deleted');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  return (
    <AdminLayout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Products</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditing(null); setForm(emptyProduct); }}>
          Add Product
        </button>
      </div>

      <AlertMessage type="success" message={message} onClose={() => setMessage(null)} />
      <AlertMessage message={error} />

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>{editing ? 'Edit Product' : 'New Product'}</h5>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-2">
                  <input className="form-control" name="name" placeholder="Name" required value={form.name} onChange={handleChange} />
                </div>
                <div className="col-md-3 mb-2">
                  <input className="form-control" name="sku" placeholder="SKU" required value={form.sku} onChange={handleChange} />
                </div>
                <div className="col-md-3 mb-2">
                  <input className="form-control" name="slug" placeholder="Slug (auto)" value={form.slug} onChange={handleChange} />
                </div>
              </div>
              <textarea className="form-control mb-2" name="description" placeholder="Description" required rows="2" value={form.description} onChange={handleChange} />
              <div className="row">
                <div className="col-md-3 mb-2">
                  <select className="form-select" name="category_id" required value={form.category_id} onChange={handleChange}>
                    <option value="">Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-md-3 mb-2">
                  <select className="form-select" name="brand_id" value={form.brand_id} onChange={handleChange}>
                    <option value="">Brand</option>
                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <input type="number" className="form-control" name="price" placeholder="Price" required value={form.price} onChange={handleChange} />
                </div>
                <div className="col-md-2 mb-2">
                  <input type="number" className="form-control" name="discount_price" placeholder="Discount" value={form.discount_price} onChange={handleChange} />
                </div>
                <div className="col-md-2 mb-2">
                  <input type="number" className="form-control" name="stock" placeholder="Stock" required value={form.stock} onChange={handleChange} />
                </div>
              </div>
              <div className="row">
                <div className="col-md-4 mb-2"><input className="form-control" name="vehicle_make" placeholder="Vehicle Make" value={form.vehicle_make} onChange={handleChange} /></div>
                <div className="col-md-4 mb-2"><input className="form-control" name="vehicle_model" placeholder="Vehicle Model" value={form.vehicle_model} onChange={handleChange} /></div>
                <div className="col-md-4 mb-2"><input className="form-control" name="vehicle_year" placeholder="Year Range" value={form.vehicle_year} onChange={handleChange} /></div>
              </div>
              <div className="form-check form-check-inline">
                <input type="checkbox" className="form-check-input" name="is_active" checked={form.is_active} onChange={handleChange} id="active" />
                <label className="form-check-label" htmlFor="active">Active</label>
              </div>
              <div className="form-check form-check-inline">
                <input type="checkbox" className="form-check-input" name="is_featured" checked={form.is_featured} onChange={handleChange} id="featured" />
                <label className="form-check-label" htmlFor="featured">Featured</label>
              </div>
              <div className="mt-2">
                <button type="submit" className="btn btn-success me-2">{editing ? 'Update' : 'Create'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <LoadingSpinner /> : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>₹{p.effective_price}</td>
                  <td className={p.stock <= 5 ? 'text-danger fw-bold' : ''}>{p.stock}</td>
                  <td>{p.in_stock ? <span className="badge bg-success">Active</span> : <span className="badge bg-danger">Out</span>}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(p)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.slug)}>Delete</button>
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

export default AdminProducts;
