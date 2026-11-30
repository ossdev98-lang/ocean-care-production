import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-label="Ocean Care admin login">
        <div className="admin-login-form-side">
          <img
            className="admin-login-logo"
            src="/assets/logo/logo.png"
            alt="Ocean Care"
          />

          <div className="admin-login-heading">
            <span className="admin-login-kicker">
              <ShieldCheck size={15} aria-hidden="true" />
              Secure admin portal
            </span>
            <h1>Welcome back</h1>
            <p>Sign in to manage Ocean Care website content.</p>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="admin-email">Email address</label>
              <div className="admin-login-input-wrap">
                <Mail size={18} aria-hidden="true" />
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="admin@ocean-care.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password">Password</label>
              <div className="admin-login-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="admin-login-options">
              <span>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </span>
              <span className="admin-login-secure">Protected session</span>
            </label>

            {error && (
              <div className="admin-login-error" role="alert">
                <AlertCircle size={17} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="admin-login-submit"
            >
              <span>{loading ? 'Signing in...' : 'Sign in'}</span>
              {!loading && <ArrowRight size={18} aria-hidden="true" />}
            </button>
          </form>

          <p className="admin-login-footer">
            A &amp; H MEDICARE <span /> Ocean Care
          </p>
        </div>

        <div className="admin-login-visual" aria-hidden="true">
          <div className="admin-login-visual-glow" />
          <img
            src="/assets/banners/Smiling Business Team Cutout.png"
            alt=""
          />
          <div className="admin-login-visual-card">
            <span className="admin-login-visual-icon">
              <ShieldCheck size={18} />
            </span>
            <div>
              <strong>Ocean Care CMS</strong>
              <small>Trusted healthcare management</small>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
