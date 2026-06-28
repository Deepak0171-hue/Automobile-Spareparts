import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services';
import AlertMessage from '../components/AlertMessage';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const uid = searchParams.get('uid');
  const token = searchParams.get('token');

  const [form, setForm] = useState({ new_password: '', new_password_confirm: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.new_password !== form.new_password_confirm) {
      setError({ new_password_confirm: 'Passwords do not match' });
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ uid, token, ...form });
      navigate('/login', { state: { message: 'Password reset successful. Please login.' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!uid || !token) {
    return (
      <div className="container py-5 text-center">
        <AlertMessage message="Invalid reset link." />
        <Link to="/forgot-password" className="btn btn-primary">Request New Link</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body p-4">
              <h3 className="text-center mb-4">Reset Password</h3>
              <AlertMessage message={error} />
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-control" required minLength="8"
                    value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-control" required
                    value={form.new_password_confirm} onChange={(e) => setForm({ ...form, new_password_confirm: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
