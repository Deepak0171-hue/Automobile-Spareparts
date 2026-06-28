import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoryService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryService.getCategories()
      .then(({ data }) => setCategories(data.results || data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Product Categories</h2>
      <div className="row g-4">
        {categories.map((cat) => (
          <div key={cat.id} className="col-md-4">
            <Link to={`/products?category=${cat.id}`} className="text-decoration-none">
              <div className="card product-card h-100">
                <div className="card-body text-center p-4">
                  <div className="display-4 mb-3">&#128295;</div>
                  <h5 className="text-dark">{cat.name}</h5>
                  <p className="text-muted">{cat.description}</p>
                  <span className="badge bg-primary">{cat.product_count} products</span>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
