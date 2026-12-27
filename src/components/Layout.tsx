import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  Package,
  PenTool,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  UserCircle2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ToastContainer } from './ToastContainer';

export const Layout: React.FC = () => {
  const { currentUser, cartCount, settings, toggleTheme, logout, activities } = useApp();
  const [collapsed, setCollapsed] = useState(settings.appearance.compactSidebar);
  const [globalQuery, setGlobalQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  const navigate = useNavigate();
  const location = useLocation();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    if (location.pathname.startsWith('/users')) {
      navigate(`/users?q=${encodeURIComponent(q)}`);
    } else {
      navigate(`/products?q=${encodeURIComponent(q)}`);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const initials = (currentUser?.name || 'PM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''}`}
        aria-label="Primary sidebar navigation"
      >
        <div className="sidebar-header">
          <NavLink
            to="/dashboard"
            className="brand-mark"
            style={{ color: '#ffffff' }}
            aria-label="Meridian Home"
          >
            <span className="brand-icon">
              <Layers size={18} />
            </span>
            {!collapsed && <span>Meridian</span>}
          </NavLink>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 4,
              display: 'inline-flex',
            }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {!collapsed && <div className="sidebar-section-label">Operations</div>}
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>
          <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            {!collapsed && <span>Users</span>}
          </NavLink>

          {!collapsed && <div className="sidebar-section-label">Storefront</div>}
          <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Package size={18} />
            {!collapsed && <span>Products</span>}
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <ShoppingCart size={18} />
            {!collapsed && <span>Shopping Cart</span>}
            {!collapsed && cartCount > 0 && (
              <span className="nav-badge" data-testid="sidebar-cart-badge">
                {cartCount}
              </span>
            )}
          </NavLink>

          {!collapsed && <div className="sidebar-section-label">Workspace</div>}
          <NavLink to="/canvas" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <PenTool size={18} />
            {!collapsed && <span>Asset Canvas</span>}
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleSignOut}
            className="nav-item"
            style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            <LogOut size={18} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <form onSubmit={handleGlobalSearch} className="topbar-search" role="search">
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search products or users..."
              aria-label="Global search"
            />
          </form>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={
                settings.appearance.theme === 'light'
                  ? 'Switch to dark mode'
                  : 'Switch to light mode'
              }
              title="Toggle theme"
            >
              {settings.appearance.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#ef4444',
                    }}
                  />
                )}
              </button>

              {notifOpen && (
                <div className="popover-menu" style={{ width: 300, padding: 10 }} role="menu">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '4px 6px 10px',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <strong style={{ fontSize: '0.875rem' }}>Notifications</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setUnreadCount(0)}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                    {activities.slice(0, 3).map((act) => (
                      <div
                        key={act.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--bg-subtle)',
                          fontSize: '0.8rem',
                        }}
                      >
                        <div>
                          <strong>{act.actor}</strong> {act.action} <strong>{act.target}</strong>
                        </div>
                        <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                          {act.timestamp}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/cart')}
              aria-label={`Shopping cart with ${cartCount} items`}
              data-testid="header-cart-button"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span
                  data-testid="header-cart-count"
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 999,
                    background: 'var(--primary)',
                    color: '#fff',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="User account menu"
                aria-expanded={userMenuOpen}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 10px 4px 4px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                    color: '#fff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {initials}
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  {currentUser?.name || 'Playwright MCP'}
                </span>
              </button>

              {userMenuOpen && (
                <div className="popover-menu" role="menu">
                  <div
                    style={{
                      padding: '8px 12px',
                      borderBottom: '1px solid var(--border)',
                      marginBottom: 4,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                      {currentUser?.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {currentUser?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate('/settings/profile');
                    }}
                  >
                    <UserCircle2 size={16} /> Profile Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate('/settings/security');
                    }}
                  >
                    <Settings size={16} /> Security & Preferences
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item"
                    style={{ color: 'var(--danger)' }}
                    onClick={handleSignOut}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
