import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../api/dashboard';
import StatCard from '../components/StatCard';
import { LoadingSpinner, ErrorAlert } from '../components/UI';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert message={error} />;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's what's happening with your inventory</p>
        </div>
      </div>

      <div className="stat-cards">
        <StatCard icon="📦" value={stats.total_products} label="Total Products"  color="blue"   />
        <StatCard icon="👥" value={stats.total_customers} label="Total Customers" color="purple" />
        <StatCard icon="🛒" value={stats.total_orders}   label="Total Orders"   color="green"  />
        <StatCard icon="💰" value={formatCurrency(stats.total_revenue)} label="Total Revenue" color="orange" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Low Stock Alert */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">⚠️ Low Stock Alert</span>
            <Link to="/products" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {stats.low_stock_products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: 36 }}>✅</div>
              <p style={{ marginTop: 10, fontSize: 14 }}>All products are well stocked!</p>
            </div>
          ) : (
            <ul className="low-stock-list">
              {stats.low_stock_products.map(p => (
                <li key={p.id} className="low-stock-item">
                  <div>
                    <div className="low-stock-name">{p.name}</div>
                    <code className="sku">{p.sku}</code>
                  </div>
                  <div className="low-stock-qty">
                    {p.quantity === 0
                      ? <span className="badge badge-red">Out of Stock</span>
                      : <span className="badge badge-orange">{p.quantity} left</span>
                    }
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">⚡ Quick Actions</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { to: '/products',  icon: '📦', label: 'Manage Products',   desc: 'Add, edit, or remove products' },
              { to: '/customers', icon: '👥', label: 'Manage Customers',  desc: 'View and manage your customers' },
              { to: '/orders',    icon: '🛒', label: 'Create New Order',  desc: 'Place a new customer order'     },
            ].map(({ to, icon, label, desc }) => (
              <Link
                key={to}
                to={to}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px',
                  background: 'rgba(99,130,201,0.05)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  color: 'inherit'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.1)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,130,201,0.05)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
              >
                <span style={{ fontSize: 28 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{desc}</div>
                </div>
                <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>→</span>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
