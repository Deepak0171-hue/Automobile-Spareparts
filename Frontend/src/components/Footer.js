import { Link } from 'react-router-dom';

const Footer = () => (
  <footer>
    <div className="container">
      <div className="row">
        <div className="col-md-4 mb-3">
          <h5 className="text-white">AutoParts</h5>
          <p>Your trusted source for genuine automobile spare parts. Quality parts for every vehicle.</p>
        </div>
        <div className="col-md-4 mb-3">
          <h6 className="text-white">Quick Links</h6>
          <ul className="list-unstyled">
            <li><Link to="/products" className="text-decoration-none text-secondary">Products</Link></li>
            <li><Link to="/categories" className="text-decoration-none text-secondary">Categories</Link></li>
            <li><Link to="/cart" className="text-decoration-none text-secondary">Cart</Link></li>
          </ul>
        </div>
        <div className="col-md-4 mb-3">
          <h6 className="text-white">Contact</h6>
          <p className="mb-1">support@autoparts.com</p>
          <p className="mb-1">+91 1800-123-4567</p>
        </div>
      </div>
      <hr className="border-secondary" />
      <p className="text-center mb-0 small">&copy; {new Date().getFullYear()} AutoParts. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
