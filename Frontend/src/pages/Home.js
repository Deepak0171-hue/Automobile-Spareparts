import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { productService, categoryService } from '../services';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productService.getProducts({ is_featured: true, page_size: 8 }),
          categoryService.getCategories(),
        ]);
        setFeatured(prodRes.data.results || prodRes.data);
        setCategories((catRes.data.results || catRes.data).slice(0, 6));
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <>
      <section className="hero-section">
        <div className="container text-center">
          <h1 className="display-4 fw-bold mb-3">Genuine Auto Spare Parts</h1>
          <p className="lead mb-4">Quality parts for every make and model. Fast delivery across India.</p>
          <Link to="/products" className="btn btn-primary btn-lg me-2">Shop Now</Link>
          <Link to="/categories" className="btn btn-outline-light btn-lg">Browse Categories</Link>
        </div>
      </section>

      <div className="container py-5">
        <h2 className="mb-4">Shop by Category</h2>
        <div className="row g-3 mb-5">
          {categories.map((cat) => (
            <div key={cat.id} className="col-6 col-md-4 col-lg-2">
              <Link to={`/products?category=${cat.id}`} className="text-decoration-none">
                <div className="card text-center p-3 product-card">
                  <div className="display-6 mb-2">&#128295;</div>
                  <h6 className="mb-0 text-dark">{cat.name}</h6>
                  <small className="text-muted">{cat.product_count} items</small>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Featured Products</h2>
          <Link to="/products" className="btn btn-outline-primary">View All</Link>
        </div>

        {loading ? <LoadingSpinner /> : (
          <div className="row g-4">
            {featured.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Home;
