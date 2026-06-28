import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

const Checkout = () => {
  const { user } = useAuth();
  const { cart, fetchCart, cartTotal } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_postal_code: user?.postal_code || '',
    shipping_country: user?.country || 'India',
    phone: user?.phone || '',
    payment_method: 'cod',
    notes: '',
  });

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await orderService.placeOrder(form);
      navigate('/orders', { state: { message: `Order ${data.order_number} placed successfully!` } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart) return <LoadingSpinner />;

  const shipping = cartTotal >= 500 ? 0 : 99;
  const tax = (cartTotal * 0.18).toFixed(2);
  const total = (parseFloat(cartTotal) + shipping + parseFloat(tax)).toFixed(2);

  return (
    <div className="container py-4">
      <h2 className="mb-4">Checkout</h2>
      <AlertMessage message={error} />

      <div className="row">
        <div className="col-lg-7">
          <form onSubmit={handleSubmit}>
            <div className="card mb-4">
              <div className="card-header"><h5 className="mb-0">Shipping Address</h5></div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label">Address</label>
                  <textarea className="form-control" name="shipping_address" required rows="2"
                    value={form.shipping_address} onChange={handleChange} />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">City</label>
                    <input className="form-control" name="shipping_city" required value={form.shipping_city} onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">State</label>
                    <input className="form-control" name="shipping_state" required value={form.shipping_state} onChange={handleChange} />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Postal Code</label>
                    <input className="form-control" name="shipping_postal_code" required value={form.shipping_postal_code} onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Phone</label>
                    <input className="form-control" name="phone" required value={form.phone} onChange={handleChange} />
                  </div>
                </div>
              </div>
            </div>

            <div className="card mb-4">
              <div className="card-header"><h5 className="mb-0">Payment Method</h5></div>
              <div className="card-body">
                {['cod', 'upi', 'card', 'netbanking'].map((method) => (
                  <div key={method} className="form-check mb-2">
                    <input className="form-check-input" type="radio" name="payment_method" id={method}
                      value={method} checked={form.payment_method === method} onChange={handleChange} />
                    <label className="form-check-label text-capitalize" htmlFor={method}>
                      {method === 'cod' ? 'Cash on Delivery' : method === 'upi' ? 'UPI' : method === 'card' ? 'Credit/Debit Card' : 'Net Banking'}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Order Notes (optional)</label>
              <textarea className="form-control" name="notes" rows="2" value={form.notes} onChange={handleChange} />
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order — ₹${total}`}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card">
            <div className="card-header"><h5 className="mb-0">Order Summary</h5></div>
            <div className="card-body">
              {cart.items?.map((item) => (
                <div key={item.id} className="d-flex justify-content-between mb-2">
                  <span>{item.product_name} x{item.quantity}</span>
                  <span>₹{item.subtotal}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between"><span>Subtotal</span><span>₹{cartTotal}</span></div>
              <div className="d-flex justify-content-between text-muted"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              <div className="d-flex justify-content-between text-muted"><span>Tax (18%)</span><span>₹{tax}</span></div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5"><span>Total</span><span>₹{total}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
