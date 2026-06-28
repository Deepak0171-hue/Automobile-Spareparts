import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService, categoryService, brandService } from '../services';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const page = parseInt(searchParams.get('page') || '1');
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const ordering = searchParams.get('ordering') || '-created_at';

  const [filters, setFilters] = useState({ search, category, brand, minPrice, maxPrice, ordering });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, ordering };
      if (search) params.search = search;
      if (category) params.category = category;
      if (brand) params.brand = brand;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;

      const { data } = await productService.getProducts(params);
      setProducts(data.results || data);
      setCount(data.count || data.length);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, brand, minPrice, maxPrice, ordering]);

  useEffect(() => {
    categoryService.getCategories().then(({ data }) => setCategories(data.results || data));
    brandService.getBrands().then(({ data }) => setBrands(data.results || data));
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const applyFilters = (e) => {
    e.preventDefault();
    const params = { page: '1' };
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.brand) params.brand = filters.brand;
    if (filters.minPrice) params.min_price = filters.minPrice;
    if (filters.maxPrice) params.max_price = filters.maxPrice;
    if (filters.ordering) params.ordering = filters.ordering;
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const params = Object.fromEntries(searchParams);
    params.page = newPage.toString();
    setSearchParams(params);
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">All Products</h2>
      <div className="row">
        <div className="col-md-3 mb-4">
          <div className="filter-sidebar">
            <h5 className="mb-3">Filters</h5>
            <form onSubmit={applyFilters}>
              <div className="mb-3">
                <label className="form-label">Search</label>
                <input type="text" className="form-control" value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Search parts..." />
              </div>
              <div className="mb-3">
                <label className="form-label">Category</label>
                <select className="form-select" value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Brand</label>
                <select className="form-select" value={filters.brand}
                  onChange={(e) => setFilters({ ...filters, brand: e.target.value })}>
                  <option value="">All Brands</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="row mb-3">
                <div className="col-6">
                  <label className="form-label">Min ₹</label>
                  <input type="number" className="form-control" value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                </div>
                <div className="col-6">
                  <label className="form-label">Max ₹</label>
                  <input type="number" className="form-control" value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Sort By</label>
                <select className="form-select" value={filters.ordering}
                  onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
                  <option value="-created_at">Newest</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary w-100">Apply Filters</button>
            </form>
          </div>
        </div>
        <div className="col-md-9">
          <AlertMessage message={error} />
          {loading ? <LoadingSpinner /> : (
            <>
              <p className="text-muted">{count} products found</p>
              <div className="row g-4">
                {products.map((product) => (
                  <div key={product.id} className="col-6 col-md-4">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
              {products.length === 0 && <p className="text-center text-muted py-5">No products found.</p>}
              <Pagination count={count} page={page} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
