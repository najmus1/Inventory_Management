import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="main-content">
          {/* Mobile topbar with hamburger */}
          <header className="mobile-topbar">
            <button
              className="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              id="hamburger-menu-btn"
            >
              <span />
              <span />
              <span />
            </button>
            <div className="mobile-logo">
              <span className="mobile-logo-icon">🏭</span>
              <span className="mobile-logo-text">InvenTrack</span>
            </div>
          </header>

          <main className="page-content">
            <Routes>
              <Route path="/"          element={<Dashboard />} />
              <Route path="/products"  element={<Products />}  />
              <Route path="/customers" element={<Customers />} />
              <Route path="/orders"    element={<Orders />}    />
            </Routes>
          </main>
        </div>
      </div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#161f35',
            color: '#f1f5f9',
            border: '1px solid rgba(99,130,201,0.25)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </BrowserRouter>
  );
}
