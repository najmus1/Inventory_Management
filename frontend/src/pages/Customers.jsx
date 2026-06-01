import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getCustomers, createCustomer, deleteCustomer } from '../api/customers';
import Modal from '../components/Modal';
import { LoadingSpinner, ErrorAlert, EmptyState, ConfirmDialog } from '../components/UI';

function CustomerForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', address: '' });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form); };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Full Name *</label>
        <input className="form-control" value={form.full_name} onChange={set('full_name')} required placeholder="Jane Doe" />
      </div>
      <div className="form-group">
        <label>Email Address *</label>
        <input className="form-control" type="email" value={form.email} onChange={set('email')} required placeholder="jane@example.com" />
      </div>
      <div className="form-group">
        <label>Phone Number</label>
        <input className="form-control" value={form.phone} onChange={set('phone')} placeholder="+1 (555) 000-0000" />
      </div>
      <div className="form-group">
        <label>Address</label>
        <textarea className="form-control" value={form.address} onChange={set('address')} placeholder="123 Main St, City, Country" />
      </div>
      <div className="modal-footer">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Add Customer'}
        </button>
      </div>
    </form>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    getCustomers()
      .then(r => setCustomers(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await createCustomer(data);
      toast.success('Customer added!');
      setShowCreate(false);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCustomer(deleteItem.id);
      toast.success('Customer deleted');
      setDeleteItem(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  };

  const filtered = customers.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  );

  const initials = (name) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const avatarColors = ['blue', 'purple', 'green', 'orange'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p>{customers.length} registered customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          ＋ Add Customer
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      <div style={{ marginBottom: 20 }}>
        <div className="search-bar">
          <span>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or phone..." />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
          <EmptyState icon="👥" title="No customers found" description={search ? 'Try a different search term' : 'Click "Add Customer" to get started'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                          background: `linear-gradient(135deg, var(--accent-${avatarColors[i % 4]}), var(--accent-purple))`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 13, fontWeight: 700, color: '#fff'
                        }}>
                          {initials(c.full_name)}
                        </div>
                        <span style={{ fontWeight: 600 }}>{c.full_name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--accent-cyan)' }}>{c.email}</td>
                    <td>{c.phone || <span className="text-muted">—</span>}</td>
                    <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.address || <span className="text-muted">—</span>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteItem(c)}>🗑️ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add New Customer">
        <CustomerForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteItem}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        message={`Are you sure you want to delete "${deleteItem?.full_name}"? This will fail if they have existing orders.`}
        loading={deleting}
      />
    </div>
  );
}
