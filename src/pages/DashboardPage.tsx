import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  DollarSign,
  Eye,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CHART_SERIES } from '../data/seedData';

type RangeKey = keyof typeof CHART_SERIES;

export const DashboardPage: React.FC = () => {
  const { users, orders, activities, currentUser } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawRange = searchParams.get('range');
  const range: RangeKey =
    rawRange === '30d' || rawRange === '90d' ? rawRange : '7d';

  const series = CHART_SERIES[range];
  const extraRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const kpis = [
    {
      label: 'Total Users',
      value: (2485 + users.length).toLocaleString(),
      delta: '+12%',
      positive: true,
      sub: 'From last week',
      icon: Users,
      color: '#2563eb',
    },
    {
      label: 'Avg. Session',
      value: '123.5 sec',
      delta: '+3.5%',
      positive: true,
      sub: 'From last week',
      icon: Clock,
      color: '#0ea5e9',
    },
    {
      label: 'Orders',
      value: (1240 + orders.length).toLocaleString(),
      delta: '+2.4%',
      positive: true,
      sub: 'From last week',
      icon: ShoppingBag,
      color: '#f59e0b',
    },
    {
      label: 'Revenue',
      value: `$${Math.round(24567 + extraRevenue).toLocaleString()}`,
      delta: '+8.4%',
      positive: true,
      sub: 'From last month',
      icon: DollarSign,
      color: '#10b981',
    },
    {
      label: 'Conversions',
      value: '2,315',
      delta: '-1.2%',
      positive: false,
      sub: 'From last week',
      icon: TrendingUp,
      color: '#8b5cf6',
    },
    {
      label: 'Page Views',
      value: '47,325',
      delta: '+23.4%',
      positive: true,
      sub: 'From last week',
      icon: Eye,
      color: '#ec4899',
    },
  ];

  // Build SVG polyline points for the area chart
  const width = 620;
  const height = 210;
  const padX = 24;
  const padY = 20;
  const maxVal = Math.max(...series.pageViews) * 1.12;

  const toCoords = (vals: number[]) =>
    vals.map((v, idx) => {
      const x =
        vals.length === 1
          ? width / 2
          : padX + (idx / (vals.length - 1)) * (width - padX * 2);
      const y = height - padY - (v / maxVal) * (height - padY * 2);
      return { x, y, v };
    });

  const pvPoints = toCoords(series.pageViews);
  const sessPoints = toCoords(series.sessions);

  const linePath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const areaPath = (pts: { x: number; y: number }[]) =>
    `${linePath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${height - padY} L ${pts[0].x.toFixed(
      1
    )} ${height - padY} Z`;

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)' }}>
            Overview
          </div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, {currentUser?.name || 'Playwright MCP'}. Here&apos;s what&apos;s happening across Meridian today.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/products')}
          >
            <Package size={16} /> Browse Catalog
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/users?new=1')}
          >
            <Plus size={16} /> Add User
          </button>
        </div>
      </div>

      <section className="kpi-grid" aria-label="Key performance metrics">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <article
              key={kpi.label}
              className="card card-hover kpi-card"
              style={{ animationDelay: `${idx * 40}ms` }}
              data-testid={`kpi-card-${kpi.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                  {kpi.label}
                </span>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: `${kpi.color}18`,
                    color: kpi.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={17} />
                </span>
              </div>

              <div className="kpi-value">{kpi.value}</div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem' }}>
                <span className={`badge ${kpi.positive ? 'badge-success' : 'badge-danger'}`}>
                  {kpi.positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                  {kpi.delta}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{kpi.sub}</span>
              </div>
            </article>
          );
        })}
      </section>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 1fr)',
          gap: 20,
        }}
      >
        <section className="card" aria-label="Network activities chart">
          <div className="card-header">
            <div>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Network Activities</h2>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                <span style={{ fontSize: '1.35rem', fontWeight: 700 }}>{series.totalLabel}</span>
                <span className="badge badge-success">{series.delta}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  vs previous period
                </span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Chart timeframe"
              style={{
                display: 'inline-flex',
                background: 'var(--bg-subtle)',
                padding: 3,
                borderRadius: 10,
                border: '1px solid var(--border)',
              }}
            >
              {(['7d', '30d', '90d'] as RangeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSearchParams({ range: key })}
                  aria-pressed={range === key}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 8,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: range === key ? 'var(--bg-surface)' : 'transparent',
                    color: range === key ? 'var(--text-primary)' : 'var(--text-muted)',
                    boxShadow: range === key ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  {key === '7d' ? '7 days' : key === '30d' ? '30 days' : '90 days'}
                </button>
              ))}
            </div>
          </div>

          <div className="card-body">
            <svg
              viewBox={`0 0 ${width} ${height + 24}`}
              style={{ width: '100%', height: 'auto', display: 'block' }}
              role="img"
              aria-label={`Network activities trend for the last ${range}`}
            >
              <defs>
                <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="sessGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = height - padY - ratio * (height - padY * 2);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              <path d={areaPath(pvPoints)} fill="url(#pvGrad)" />
              <path d={linePath(pvPoints)} fill="none" stroke="#10b981" strokeWidth="2.5" />

              <path d={areaPath(sessPoints)} fill="url(#sessGrad)" />
              <path d={linePath(sessPoints)} fill="none" stroke="#2563eb" strokeWidth="2.5" />

              {pvPoints.map((pt, i) => (
                <g key={series.labels[i]}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                  <circle
                    cx={sessPoints[i].x}
                    cy={sessPoints[i].y}
                    r="4"
                    fill="#2563eb"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y={height + 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--text-muted)"
                  >
                    {series.labels[i]}
                  </text>
                </g>
              ))}
            </svg>

            <div style={{ display: 'flex', gap: 18, marginTop: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#2563eb' }} />
                Active Sessions
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
                Page Views
              </span>
            </div>
          </div>
        </section>

        <section className="card" aria-label="Recent activity feed">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Recent Activity</h2>
            <Activity size={17} color="var(--text-muted)" />
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activities.slice(0, 6).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background:
                      item.type === 'order'
                        ? 'var(--success-soft)'
                        : item.type === 'user'
                        ? 'var(--primary-soft)'
                        : 'var(--bg-subtle)',
                    color:
                      item.type === 'order'
                        ? 'var(--success)'
                        : item.type === 'user'
                        ? 'var(--primary)'
                        : 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.actor
                    .split(' ')
                    .map((s) => s[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <div style={{ fontSize: '0.84rem', lineHeight: 1.4 }}>
                  <div>
                    <strong>{item.actor}</strong> {item.action}{' '}
                    <strong style={{ color: 'var(--primary)' }}>{item.target}</strong>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {item.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
