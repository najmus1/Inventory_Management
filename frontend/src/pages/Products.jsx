import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products';
import Modal from '../components/Modal';
import { LoadingSpinner, ErrorAlert, EmptyState, ConfirmDialog } from '../components/UI';

const EMPTY_FORM = { name: '', sku: '', description: '', price: '', quantity: '', category: '' };

function ProductForm({ initial = EMPTY_FORM, onSubmit, loading }) {
  const [form, setForm] = useState(initial);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      price: parseFloat(form.price),
      quantity: parseInt(form.quantity, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Product Name *</label>
          <input className="form-control" value={form.name} onChange={set('name')} required placeholder="e.g. Wireless Mouse" />
        </div>
        <div className="form-group">
          <label>SKU / Code *</label>
          <input className="form-control" value={form.sku} onChange={set('sku')} required placeholder="e.g. WM-001" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Price (USD) *</label>
          <input className="form-control" type="number" step="0.01" min="0" value={form.price} onChange={set('price')} required placeholder="0.00" />
        </div>
        <div className="form-group">
          <label>Quantity in Stock *</label>
          <input className="form-control" type="number" min="0" value={form.quantity} onChange={set('quantity')} required placeholder="0" />
        </div>
      </div>
      <div className="form-group">
        <label>Category</label>
        <input className="form-control" value={form.category} onChange={set('category')} placeholder="e.g. Electronics" />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea className="form-control" value={form.description} onChange={set('description')} placeholder="Optional product description..." />
      </div>
      <div className="modal-footer">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    getProducts()
      .then(r => setProducts(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await createProduct(data);
      toast.success('Product created!');
      setShowCreate(false);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    try {
      await updateProduct(editItem.id, data);
      toast.success('Product updated!');
      setEditItem(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(deleteItem.id);
      toast.success('Product deleted');
      setDeleteItem(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(search.toLowerCase())
  );

  const formatCurrency = (v) => `$${parseFloat(v).toFixed(2)}`;

  const stockBadge = (qty) => {
    if (qty === 0)  return <span className="badge badge-red">Out of Stock</span>;
    if (qty <= 10)  return <span className="badge badge-orange">{qty}</span>;
    return <span className="badge badge-green">{qty}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>{products.length} total products in inventory</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          ＋ Add Product
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <div className="search-bar">
          <span>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products by name, SKU, or category..." />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
          <EmptyState icon="📦" title="No products found" description={search ? 'Try a different search term' : 'Click "Add Product" to get started'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{p.description.slice(0, 60)}{p.description.length > 60 && '…'}</div>}
                    </td>
                    <td><code className="sku">{p.sku}</code></td>
                    <td>{p.category ? <span className="badge badge-gray">{p.category}</span> : <span className="text-muted">—</span>}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{formatCurrency(p.price)}</td>
                    <td>{stockBadge(p.quantity)}</td>
                    <td>
                      <div className="flex gap-8">
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditItem(p)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteItem(p)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add New Product">
        <ProductForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Product">
        {editItem && (
          <ProductForm
            initial={{ ...editItem, price: String(editItem.price), quantity: String(editItem.quantity) }}
            onSubmit={handleUpdate}
            loading={saving}
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteItem}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        message={`Are you sure you want to delete "${deleteItem?.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
