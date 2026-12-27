import React, { useState } from 'react';
import { NavLink, Navigate, useParams } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ToggleRow: React.FC<{
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ id, label, description, checked, onChange }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      padding: '14px 0',
      borderBottom: '1px solid var(--border)',
    }}
  >
    <div>
      <label htmlFor={id} style={{ fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
        {label}
      </label>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
        {description}
      </div>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      className="switch"
      onClick={() => onChange(!checked)}
    >
      <span className="switch-thumb" />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { tab } = useParams<{ tab?: string }>();
  const { settings, updateSettings, addToast, resetDemoData } = useApp();

  const [profileForm, setProfileForm] = useState(settings.profile);
  const [sessionsOpen, setSessionsOpen] = useState(false);

  const validTabs = ['profile', 'notifications', 'appearance', 'security'];
  if (!tab || !validTabs.includes(tab)) {
    return <Navigate to="/settings/profile" replace />;
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      setProfileForm((prev) => ({ ...prev, avatarDataUrl: dataUrl }));
      addToast('Avatar updated', `Loaded ${file.name}`, 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings('profile', profileForm);
    addToast('Profile saved', 'Your profile and localization settings were updated.', 'success');
  };

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your account profile, notifications, theme, and security preferences.
          </p>
        </div>
      </div>

      <nav className="tabs-bar" aria-label="Settings sections" role="tablist">
        <NavLink
          to="/settings/profile"
          role="tab"
          aria-selected={tab === 'profile'}
          className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
        >
          <User size={16} /> Profile
        </NavLink>
        <NavLink
          to="/settings/notifications"
          role="tab"
          aria-selected={tab === 'notifications'}
          className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
        >
          <Bell size={16} /> Notifications
        </NavLink>
        <NavLink
          to="/settings/appearance"
          role="tab"
          aria-selected={tab === 'appearance'}
          className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
        >
          <Palette size={16} /> Appearance
        </NavLink>
        <NavLink
          to="/settings/security"
          role="tab"
          aria-selected={tab === 'security'}
          className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
        >
          <Shield size={16} /> Security
        </NavLink>
      </nav>

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <section className="card" role="tabpanel" aria-label="Profile settings">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Profile & Localization</h2>
          </div>
          <form onSubmit={handleSaveProfile} className="card-body" style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
              {profileForm.avatarDataUrl ? (
                <img
                  src={profileForm.avatarDataUrl}
                  alt="Profile avatar preview"
                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {profileForm.displayName
                    .split(' ')
                    .map((s) => s[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}

              <div>
                <label htmlFor="avatar-upload" className="btn btn-secondary btn-sm">
                  <Upload size={14} /> Upload Photo
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  style={{ display: 'none' }}
                />
                <div className="form-hint" style={{ marginTop: 6 }}>
                  PNG, JPG or WebP up to 2MB.
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label htmlFor="settings-name" className="form-label">
                  Display Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  className="form-input"
                  value={profileForm.displayName}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label htmlFor="settings-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  className="form-input"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="settings-title" className="form-label">
                Job Title
              </label>
              <input
                id="settings-title"
                type="text"
                className="form-input"
                value={profileForm.jobTitle}
                onChange={(e) => setProfileForm((p) => ({ ...p, jobTitle: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="settings-bio" className="form-label">
                Bio
              </label>
              <textarea
                id="settings-bio"
                rows={3}
                className="form-textarea"
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div className="form-group">
                <label htmlFor="settings-language" className="form-label">
                  Language
                </label>
                <select
                  id="settings-language"
                  className="form-select"
                  value={profileForm.language}
                  onChange={(e) => setProfileForm((p) => ({ ...p, language: e.target.value }))}
                >
                  <option value="English (US)">English (US)</option>
                  <option value="English (UK)">English (UK)</option>
                  <option value="German">German</option>
                  <option value="French">French</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="settings-timezone" className="form-label">
                  Timezone
                </label>
                <select
                  id="settings-timezone"
                  className="form-select"
                  value={profileForm.timezone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, timezone: e.target.value }))}
                >
                  <option value="America/New_York (UTC-5)">America/New_York (UTC-5)</option>
                  <option value="America/Los_Angeles (UTC-8)">America/Los_Angeles (UTC-8)</option>
                  <option value="Europe/London (UTC+0)">Europe/London (UTC+0)</option>
                  <option value="Asia/Kolkata (UTC+5:30)">Asia/Kolkata (UTC+5:30)</option>
                  <option value="Asia/Tokyo (UTC+9)">Asia/Tokyo (UTC+9)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="settings-currency" className="form-label">
                  Currency
                </label>
                <select
                  id="settings-currency"
                  className="form-select"
                  value={profileForm.currency}
                  onChange={(e) => setProfileForm((p) => ({ ...p, currency: e.target.value }))}
                >
                  <option value="USD ($)">USD ($)</option>
                  <option value="EUR (€)">EUR (€)</option>
                  <option value="GBP (£)">GBP (£)</option>
                  <option value="INR (₹)">INR (₹)</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save Profile
            </button>
          </form>
        </section>
      )}

      {/* NOTIFICATIONS TAB */}
      {tab === 'notifications' && (
        <section className="card" role="tabpanel" aria-label="Notification settings">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Notification Channels</h2>
          </div>
          <div className="card-body" style={{ maxWidth: 680 }}>
            <ToggleRow
              id="notif-email"
              label="Email Alerts"
              description="Receive immediate emails when critical workspace events occur."
              checked={settings.notifications.emailAlerts}
              onChange={(v) => {
                updateSettings('notifications', { emailAlerts: v });
                addToast('Preference saved', `Email alerts ${v ? 'enabled' : 'disabled'}.`, 'info');
              }}
            />
            <ToggleRow
              id="notif-orders"
              label="Order Updates"
              description="Get notified when storefront orders are placed, shipped, or refunded."
              checked={settings.notifications.orderUpdates}
              onChange={(v) => {
                updateSettings('notifications', { orderUpdates: v });
                addToast('Preference saved', `Order updates ${v ? 'enabled' : 'disabled'}.`, 'info');
              }}
            />
            <ToggleRow
              id="notif-digest"
              label="Weekly Operations Digest"
              description="Summary of KPI trends and user growth delivered every Monday."
              checked={settings.notifications.weeklyDigest}
              onChange={(v) => updateSettings('notifications', { weeklyDigest: v })}
            />
            <ToggleRow
              id="notif-security"
              label="Security Alerts"
              description="Notifications for new sign-ins, role changes, and password updates."
              checked={settings.notifications.securityAlerts}
              onChange={(v) => updateSettings('notifications', { securityAlerts: v })}
            />
            <ToggleRow
              id="notif-marketing"
              label="Product Announcements"
              description="Occasional updates on new Meridian capabilities and release notes."
              checked={settings.notifications.marketingEmails}
              onChange={(v) => updateSettings('notifications', { marketingEmails: v })}
            />
            <ToggleRow
              id="notif-desktop"
              label="Desktop Push Notifications"
              description="Show real-time browser banners for incoming team activity."
              checked={settings.notifications.desktopPush}
              onChange={(v) => updateSettings('notifications', { desktopPush: v })}
            />
          </div>
        </section>
      )}

      {/* APPEARANCE TAB */}
      {tab === 'appearance' && (
        <section className="card" role="tabpanel" aria-label="Appearance settings">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Theme & Display</h2>
          </div>
          <div className="card-body" style={{ maxWidth: 680 }}>
            <fieldset style={{ border: 'none', padding: 0, margin: '0 0 20px' }}>
              <legend className="form-label" style={{ marginBottom: 10 }}>
                Color Theme
              </legend>
              <div style={{ display: 'flex', gap: 14 }}>
                {(['light', 'dark'] as const).map((mode) => (
                  <label
                    key={mode}
                    style={{
                      flex: 1,
                      padding: 14,
                      borderRadius: 12,
                      border:
                        settings.appearance.theme === mode
                          ? '2px solid var(--primary)'
                          : '1px solid var(--border)',
                      background: 'var(--bg-subtle)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <input
                      type="radio"
                      name="themeMode"
                      value={mode}
                      checked={settings.appearance.theme === mode}
                      onChange={() => updateSettings('appearance', { theme: mode })}
                    />
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                      {mode} Mode
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="form-group">
              <label htmlFor="appearance-density" className="form-label">
                Interface Density
              </label>
              <select
                id="appearance-density"
                className="form-select"
                value={settings.appearance.density}
                onChange={(e) =>
                  updateSettings('appearance', {
                    density: e.target.value as 'comfortable' | 'compact',
                  })
                }
              >
                <option value="comfortable">Comfortable (Default)</option>
                <option value="compact">Compact</option>
              </select>
            </div>

            <ToggleRow
              id="appearance-animations"
              label="Interface Animations"
              description="Enable smooth page transitions, hover elevations, and modal animations."
              checked={settings.appearance.animationsEnabled}
              onChange={(v) => updateSettings('appearance', { animationsEnabled: v })}
            />

            <ToggleRow
              id="appearance-sidebar"
              label="Default Collapsed Sidebar"
              description="Start new sessions with the navigation sidebar in compact icon mode."
              checked={settings.appearance.compactSidebar}
              onChange={(v) => updateSettings('appearance', { compactSidebar: v })}
            />
          </div>
        </section>
      )}

      {/* SECURITY TAB */}
      {tab === 'security' && (
        <section className="card" role="tabpanel" aria-label="Security settings">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Security & Session Controls</h2>
          </div>
          <div className="card-body" style={{ maxWidth: 680 }}>
            <ToggleRow
              id="sec-2fa"
              label="Two-Factor Authentication (2FA)"
              description="Require a verification code in addition to your password when signing in."
              checked={settings.security.twoFactorEnabled}
              onChange={(v) => {
                updateSettings('security', { twoFactorEnabled: v });
                addToast('Security updated', `2FA is now ${v ? 'enabled' : 'disabled'}.`, 'success');
              }}
            />
            <ToggleRow
              id="sec-login-alerts"
              label="Unrecognized Login Alerts"
              description="Alert me whenever my account is accessed from a new browser or region."
              checked={settings.security.loginAlerts}
              onChange={(v) => updateSettings('security', { loginAlerts: v })}
            />

            <div className="form-group" style={{ marginTop: 18 }}>
              <label htmlFor="sec-timeout" className="form-label">
                Idle Session Timeout
              </label>
              <select
                id="sec-timeout"
                className="form-select"
                value={settings.security.sessionTimeout}
                onChange={(e) =>
                  updateSettings('security', { sessionTimeout: e.target.value })
                }
              >
                <option value="15 minutes">15 minutes</option>
                <option value="30 minutes">30 minutes</option>
                <option value="1 hour">1 hour</option>
                <option value="4 hours">4 hours</option>
              </select>
            </div>

            {/* Accordion */}
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                overflow: 'hidden',
                marginTop: 20,
              }}
            >
              <button
                type="button"
                aria-expanded={sessionsOpen}
                onClick={() => setSessionsOpen((o) => !o)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'var(--bg-subtle)',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <span>Active Devices & Sessions (2)</span>
                {sessionsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {sessionsOpen && (
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <div>
                      <strong>MacBook Pro · Chrome</strong>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        San Francisco, US · Current session
                      </div>
                    </div>
                    <span className="badge badge-success">Active Now</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <div>
                      <strong>iPhone 16 Pro · Safari</strong>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        San Francisco, US · 3 hours ago
                      </div>
                    </div>
                    <span className="badge badge-neutral">Mobile</span>
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 24,
                padding: 16,
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Reset Workspace Data</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Restore default users, cart items, activity feed, and preferences.
                </div>
              </div>
              <button type="button" className="btn btn-secondary" onClick={resetDemoData}>
                <RotateCcw size={15} /> Reset Data
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
