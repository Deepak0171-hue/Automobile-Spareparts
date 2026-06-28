import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <div className="card product-card h-100">
      <div className="position-relative">
        {product.is_featured && (
          <span className="badge bg-danger badge-featured">Sale</span>
        )}
        <div className="product-img d-flex align-items-center justify-content-center">
          {product.image ? (
            <img src={product.image} alt={product.name} className="card-img-top product-img" />
          ) : (
            <span className="text-muted display-4">&#128663;</span>
          )}
        </div>
      </div>
      <div className="card-body d-flex flex-column">
        <small className="text-muted">{product.category_name}</small>
        <h6 className="card-title">
          <Link to={`/products/${product.slug}`} className="text-decoration-none text-dark">
            {product.name}
          </Link>
        </h6>
        <p className="small text-muted mb-1">SKU: {product.sku}</p>
        {product.vehicle_make && (
          <p className="small text-muted">{product.vehicle_make} {product.vehicle_model}</p>
        )}
        <div className="mt-auto">
          <div className="d-flex align-items-baseline gap-2">
            <span className="price-tag">₹{product.effective_price}</span>
            {hasDiscount && <span className="discount-price">₹{product.price}</span>}
          </div>
          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className={product.in_stock ? 'text-success' : 'text-danger'}>
              {product.in_stock ? 'In Stock' : 'Out of Stock'}
            </small>
            {product.average_rating > 0 && (
              <small className="text-warning">★ {product.average_rating}</small>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
