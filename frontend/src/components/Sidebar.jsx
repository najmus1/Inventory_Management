import { NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

const navItems = [
  { to: '/',          icon: '📊', label: 'Dashboard'  },
  { to: '/products',  icon: '📦', label: 'Products'   },
  { to: '/customers', icon: '👥', label: 'Customers'  },
  { to: '/orders',    icon: '🛒', label: 'Orders'     },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  // Auto-close sidebar on navigation (mobile)
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar${isOpen ? ' open' : ''}`}>
        {/* Mobile close button inside sidebar */}
        <button
          className="sidebar-mobile-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✕
        </button>

        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🏭</div>
          <div className="sidebar-logo-text">
            <h2>InvenTrack</h2>
            <span>Management System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `sidebar-nav-item${isActive ? ' active' : ''}`
              }
            >
              <span className="sidebar-nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          InvenTrack v1.0 &middot; &copy; {new Date().getFullYear()}
        </div>
      </aside>
    </>
  );
}
