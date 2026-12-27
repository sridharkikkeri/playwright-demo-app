import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthUser, UserRole } from '../types';
import { ToastContainer } from '../components/ToastContainer';

export const RegisterPage: React.FC = () => {
  const { register } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [role, setRole] = useState<UserRole>('Member');
  const [country, setCountry] = useState('United States');
  const [accountType, setAccountType] = useState<AuthUser['accountType']>('Business');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [subscribeUpdates, setSubscribeUpdates] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptTerms) {
      next.acceptTerms = 'You must agree to the Terms of Service and Privacy Policy.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      department,
      country,
      accountType,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrors({ form: res.error || 'Unable to register account.' });
      return;
    }
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand-panel" aria-label="Meridian onboarding">
        <div className="brand-mark" style={{ color: '#ffffff' }}>
          <span className="brand-icon">
            <Layers size={18} />
          </span>
          <span>Meridian</span>
        </div>

        <div style={{ maxWidth: 440, position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '2.15rem', lineHeight: 1.2, margin: '0 0 16px' }}>
            Create your workspace account in seconds.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '0.98rem', margin: '0 0 28px' }}>
            Join operations, engineering, and commerce teams managing orders, members, and
            analytics from a single unified control plane.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Instant access to Dashboard, Users, and Storefront',
              'Role-based controls for teams of any size',
              'Customizable notifications and workspace preferences',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} color="#34d399" />
                <span style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          © {new Date().getFullYear()} Meridian Systems Inc.
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card" style={{ maxWidth: 520 }}>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700 }}>Create account</h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Give us some of your information to get free workspace access.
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
                marginBottom: 16,
              }}
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Cameron Williamson"
                aria-invalid={Boolean(errors.name)}
                className={`form-input ${errors.name ? 'input-error' : ''}`}
              />
              {errors.name && (
                <span className="form-error" role="alert">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Work Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cameron@company.com"
                aria-invalid={Boolean(errors.email)}
                className={`form-input ${errors.email ? 'input-error' : ''}`}
              />
              {errors.email && (
                <span className="form-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className={`form-input ${errors.password ? 'input-error' : ''}`}
                />
                {errors.password && (
                  <span className="form-error" role="alert">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm" className="form-label">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                />
                {errors.confirmPassword && (
                  <span className="form-error" role="alert">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label htmlFor="reg-department" className="form-label">
                  Department
                </label>
                <select
                  id="reg-department"
                  className="form-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="Operations">Operations</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Design">Design</option>
                  <option value="Finance">Finance</option>
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="reg-country" className="form-label">
                  Country
                </label>
                <select
                  id="reg-country"
                  className="form-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Germany">Germany</option>
                  <option value="India">India</option>
                  <option value="Australia">Australia</option>
                  <option value="Singapore">Singapore</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-role" className="form-label">
                Primary Role
              </label>
              <select
                id="reg-role"
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="Member">Member</option>
                <option value="Analyst">Analyst</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <fieldset
              style={{
                border: 'none',
                padding: 0,
                margin: '0 0 16px',
              }}
            >
              <legend className="form-label" style={{ marginBottom: 8 }}>
                Account Type
              </legend>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {(['Personal', 'Business', 'Enterprise'] as const).map((type) => (
                  <label key={type} className="checkbox-row">
                    <input
                      type="radio"
                      name="accountType"
                      value={type}
                      checked={accountType === type}
                      onChange={() => setAccountType(type)}
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="form-group" style={{ gap: 10 }}>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                />
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>
              {errors.acceptTerms && (
                <span className="form-error" role="alert">
                  {errors.acceptTerms}
                </span>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={subscribeUpdates}
                  onChange={(e) => setSubscribeUpdates(e.target.checked)}
                />
                <span>Send me monthly product updates and release notes</span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '11px 16px' }}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Creating account...
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              margin: '18px 0 0',
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Log in
            </Link>
          </p>
        </div>
      </section>

      <ToastContainer />
    </div>
  );
};
