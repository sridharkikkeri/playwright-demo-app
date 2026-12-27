import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Layers, Lock, Mail, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ToastContainer } from '../components/ToastContainer';

export const LoginPage: React.FC = () => {
  const { login, addToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }
    if (rememberMe) {
      localStorage.setItem('meridian_remember_email', email.trim());
    }
    navigate(from, { replace: true });
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
    addToast('Reset link sent', `Instructions sent to ${resetEmail.trim()}`, 'info');
  };

  const fillDemoAccount = () => {
    setEmail('playwright.mcp@meridian.io');
    setPassword('Password123!');
    setErrors({});
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand-panel" aria-label="Meridian overview">
        <div className="brand-mark" style={{ color: '#ffffff' }}>
          <span className="brand-icon">
            <Layers size={18} />
          </span>
          <span>Meridian</span>
        </div>

        <div style={{ maxWidth: 440, position: 'relative', zIndex: 1 }}>
          <span
            className="badge"
            style={{
              background: 'rgba(255, 255, 255, 0.14)',
              color: '#e2e8f0',
              marginBottom: 16,
            }}
          >
            Operations & Commerce Suite
          </span>
          <h1 style={{ fontSize: '2.25rem', lineHeight: 1.18, margin: '0 0 16px' }}>
            Run your workspace, team, and storefront in one place.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', margin: '0 0 28px' }}>
            Real-time analytics, role-based user directory, catalog management, and seamless
            checkout built for modern operations teams.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Live operational KPIs and network activity charts',
              'Full team directory with search, filtering, and roles',
              'Integrated product catalog and end-to-end cart checkout',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} color="#34d399" />
                <span style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          © {new Date().getFullYear()} Meridian Systems Inc. All rights reserved.
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>Log in.</h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Log in with the credentials you entered during registration.
            </p>
          </div>

          {errors.form && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                fontSize: '0.85rem',
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="playwright.mcp@meridian.io"
                  aria-invalid={Boolean(errors.email)}
                  className={`form-input ${errors.email ? 'input-error' : ''}`}
                  style={{ paddingLeft: 38 }}
                />
              </div>
              {errors.email && (
                <span className="form-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  className={`form-input ${errors.password ? 'input-error' : ''}`}
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error" role="alert">
                  {errors.password}
                </span>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Keep me logged in</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setForgotOpen(true);
                  setResetSent(false);
                  setResetEmail(email);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '11px 16px' }}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Signing in...
                </>
              ) : (
                <>
                  Log in <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <div>
                <strong>Workspace Admin:</strong> playwright.mcp@meridian.io
              </div>
              <div>
                <strong>Password:</strong> Password123!
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fillDemoAccount}
            >
              Auto-fill
            </button>
          </div>

          <p
            style={{
              textAlign: 'center',
              margin: '20px 0 0',
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
            }}
          >
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ fontWeight: 600 }}>
              Sign Up
            </Link>
          </p>
        </div>
      </section>

      {forgotOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="reset-title" style={{ margin: 0, fontSize: '1.1rem' }}>
                Reset your password
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => setForgotOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            {resetSent ? (
              <div className="modal-body">
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  If an account exists for <strong>{resetEmail}</strong>, we&apos;ve sent a password
                  reset link. Check your inbox.
                </p>
                <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setForgotOpen(false)}
                  >
                    Back to Login
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit}>
                <div className="modal-body">
                  <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Enter your workspace email and we&apos;ll send you a reset link.
                  </p>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="reset-email" className="form-label">
                      Email address
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      className="form-input"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@meridian.io"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setForgotOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};
