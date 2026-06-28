import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../services';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

const ProductDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [review, setReview] = useState({ rating: 5, title: '', comment: '' });

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, relRes] = await Promise.all([
          productService.getProduct(slug),
          productService.getRelated(slug),
        ]);
        setProduct(prodRes.data);
        setRelated(relRes.data);
      } catch {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!user) {
      setError('Please login to add items to cart');
      return;
    }
    try {
      await addToCart(product.id, quantity);
      setMessage('Added to cart!');
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add to cart');
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await productService.addReview(slug, review);
      setMessage('Review submitted!');
      const { data } = await productService.getProduct(slug);
      setProduct(data);
      setReview({ rating: 5, title: '', comment: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!product) return <div className="container py-5"><AlertMessage message={error || 'Product not found'} /></div>;

  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <div className="container py-4">
      <AlertMessage type="success" message={message} onClose={() => setMessage(null)} />
      <AlertMessage message={error} onClose={() => setError(null)} />

      <div className="row mb-5">
        <div className="col-md-5">
          <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: 400 }}>
            {product.image ? (
              <img src={product.image} alt={product.name} className="img-fluid rounded" style={{ maxHeight: 380 }} />
            ) : (
              <span className="display-1 text-muted">&#128663;</span>
            )}
          </div>
        </div>
        <div className="col-md-7">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
              <li className="breadcrumb-item">{product.category?.name}</li>
              <li className="breadcrumb-item active">{product.name}</li>
            </ol>
          </nav>
          <h2>{product.name}</h2>
          <p className="text-muted">SKU: {product.sku} | Brand: {product.brand?.name || 'N/A'}</p>
          {product.average_rating > 0 && <p className="text-warning">★ {product.average_rating} / 5</p>}

          <div className="d-flex align-items-baseline gap-3 mb-3">
            <span className="price-tag fs-2">₹{product.effective_price}</span>
            {hasDiscount && <span className="discount-price fs-5">₹{product.price}</span>}
          </div>

          <p>{product.description}</p>

          {(product.vehicle_make || product.vehicle_model) && (
            <div className="mb-3">
              <strong>Compatible:</strong> {product.vehicle_make} {product.vehicle_model} ({product.vehicle_year})
            </div>
          )}

          <p className={product.in_stock ? 'text-success fw-bold' : 'text-danger fw-bold'}>
            {product.in_stock ? `${product.stock} in stock` : 'Out of Stock'}
          </p>

          {product.in_stock && (
            <div className="d-flex gap-2 align-items-center mb-3">
              <input type="number" className="form-control w-auto" min="1" max={product.stock}
                value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} />
              <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>Add to Cart</button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mb-5">
        <h4>Reviews ({product.reviews?.length || 0})</h4>
        {product.reviews?.map((r) => (
          <div key={r.id} className="border-bottom py-3">
            <strong>{r.user_name}</strong> <span className="text-warning">{'★'.repeat(r.rating)}</span>
            {r.title && <p className="mb-1 fw-semibold">{r.title}</p>}
            <p className="mb-0 text-muted">{r.comment}</p>
          </div>
        ))}

        {user && (
          <form onSubmit={handleReview} className="mt-4">
            <h5>Write a Review</h5>
            <div className="mb-2">
              <select className="form-select w-auto" value={review.rating}
                onChange={(e) => setReview({ ...review, rating: parseInt(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
              </select>
            </div>
            <input type="text" className="form-control mb-2" placeholder="Title (optional)"
              value={review.title} onChange={(e) => setReview({ ...review, title: e.target.value })} />
            <textarea className="form-control mb-2" rows="3" placeholder="Your review" required
              value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            <button type="submit" className="btn btn-outline-primary">Submit Review</button>
          </form>
        )}
      </div>

      {related.length > 0 && (
        <>
          <h4 className="mb-3">Related Products</h4>
          <div className="row g-4">
            {related.map((p) => (
              <div key={p.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ProductDetail;
