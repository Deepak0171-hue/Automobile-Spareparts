import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

const Cart = () => {
  const { cart, loading, fetchCart, updateQuantity, removeItem, cartTotal } = useCart();
  const [error, setError] = useState(null);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQuantityChange = async (itemId, qty) => {
    if (qty < 1) return;
    try {
      await updateQuantity(itemId, qty);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove item');
    }
  };

  if (loading) return <LoadingSpinner />;

  if (!cart?.items?.length) {
    return (
      <div className="container py-5 text-center">
        <h3>Your cart is empty</h3>
        <p className="text-muted">Browse our products and add items to your cart.</p>
        <Link to="/products" className="btn btn-primary">Shop Products</Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="mb-4">Shopping Cart</h2>
      <AlertMessage message={error} onClose={() => setError(null)} />

      <div className="row">
        <div className="col-lg-8">
          {cart.items.map((item) => (
            <div key={item.id} className="card mb-3">
              <div className="card-body">
                <div className="row align-items-center">
                  <div className="col-auto">
                    <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ width: 80, height: 80 }}>
                      <span className="fs-3">&#128663;</span>
                    </div>
                  </div>
                  <div className="col">
                    <Link to={`/products/${item.product_slug}`} className="text-decoration-none">
                      <h6 className="mb-1">{item.product_name}</h6>
                    </Link>
                    <p className="mb-0 text-muted">₹{item.unit_price} each</p>
                  </div>
                  <div className="col-auto">
                    <div className="input-group input-group-sm" style={{ width: 120 }}>
                      <button className="btn btn-outline-secondary" onClick={() => handleQuantityChange(item.id, item.quantity - 1)}>-</button>
                      <input type="number" className="form-control text-center" value={item.quantity} readOnly />
                      <button className="btn btn-outline-secondary" onClick={() => handleQuantityChange(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="col-auto text-end">
                    <p className="fw-bold mb-1">₹{item.subtotal}</p>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleRemove(item.id)}>Remove</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="col-lg-4">
          <div className="card">
            <div className="card-body">
              <h5>Order Summary</h5>
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal ({cart.total_items} items)</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="d-flex justify-content-between mb-2 text-muted">
                <span>Shipping</span>
                <span>{cartTotal >= 500 ? 'FREE' : '₹99'}</span>
              </div>
              <div className="d-flex justify-content-between mb-2 text-muted">
                <span>Tax (18% GST)</span>
                <span>₹{(cartTotal * 0.18).toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span>
                <span>₹{(parseFloat(cartTotal) + (cartTotal >= 500 ? 0 : 99) + cartTotal * 0.18).toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="btn btn-primary w-100 btn-lg">Proceed to Checkout</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
