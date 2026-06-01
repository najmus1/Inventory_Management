import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getOrders, createOrder, deleteOrder } from '../api/orders';
import { getCustomers } from '../api/customers';
import { getProducts } from '../api/products';
import Modal from '../components/Modal';
import { LoadingSpinner, ErrorAlert, EmptyState, ConfirmDialog } from '../components/UI';

const STATUS_BADGES = {
  pending:   'badge-orange',
  confirmed: 'badge-blue',
  shipped:   'badge-purple',
  delivered: 'badge-green',
  cancelled: 'badge-red',
};

function CreateOrderForm({ onSubmit, loading }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()]).then(([c, p]) => {
      setCustomers(c.data);
      setProducts(p.data);
    });
  }, []);

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const setItemField = (idx, key, val) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [key]: val } : item));

  const calcTotal = () => {
    return items.reduce((sum, item) => {
      const product = products.find(p => p.id === parseInt(item.product_id));
      if (!product || !item.quantity) return sum;
      return sum + parseFloat(product.price) * parseInt(item.quantity);
    }, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerId) { toast.error('Please select a customer'); return; }
    const validItems = items.filter(i => i.product_id && i.quantity > 0);
    if (validItems.length === 0) { toast.error('Add at least one product'); return; }
    onSubmit({
      customer_id: parseInt(customerId),
      notes,
      items: validItems.map(i => ({
        product_id: parseInt(i.product_id),
        quantity: parseInt(i.quantity),
      }))
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Customer *</label>
        <select className="form-control" value={customerId} onChange={e => setCustomerId(e.target.value)} required>
          <option value="">Select a customer...</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Order Items *</label>
        {items.map((item, idx) => (
          <div key={idx} className="order-item-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <select
                className="form-control"
                value={item.product_id}
                onChange={e => setItemField(idx, 'product_id', e.target.value)}
              >
                <option value="">Select product...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                    {p.name} ({p.quantity} in stock) — ${parseFloat(p.price).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                className="form-control"
                type="number"
                min="1"
                value={item.quantity}
                onChange={e => setItemField(idx, 'quantity', e.target.value)}
                placeholder="Qty"
              />
            </div>
            <button
              type="button"
              className="btn btn-danger btn-icon"
              onClick={() => removeItem(idx)}
              disabled={items.length === 1}
              style={{ height: 42 }}
            >✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-secondary btn-sm mt-8" onClick={addItem}>
          ＋ Add Another Item
        </button>
      </div>

      {calcTotal() > 0 && (
        <div className="order-total-box">
          <div className="label">Estimated Total</div>
          <div className="amount">${calcTotal().toFixed(2)}</div>
        </div>
      )}

      <div className="form-group mt-16">
        <label>Notes</label>
        <textarea className="form-control" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional order notes..." />
      </div>

      <div className="modal-footer">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Placing Order...' : '🛒 Place Order'}
        </button>
      </div>
    </form>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [viewOrder, setViewOrder] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    getOrders()
      .then(r => setOrders(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await createOrder(data);
      toast.success('Order placed successfully!');
      setShowCreate(false);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteOrder(deleteItem.id);
      toast.success('Order cancelled and stock restored');
      setDeleteItem(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  };

  const formatCurrency = (v) => `$${parseFloat(v).toFixed(2)}`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>{orders.length} total orders</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          ＋ New Order
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      <div className="card" style={{ padding: 0 }}>
        {loading ? <LoadingSpinner /> : orders.length === 0 ? (
          <EmptyState icon="🛒" title="No orders yet" description='Click "New Order" to place your first order' />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><code className="sku">#{String(o.id).padStart(5, '0')}</code></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{o.customer?.full_name || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.customer?.email}</div>
                    </td>
                    <td>
                      <span className="badge badge-gray">{o.items?.length || 0} item{o.items?.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{formatCurrency(o.total_amount)}</td>
                    <td><span className={`badge ${STATUS_BADGES[o.status] || 'badge-gray'}`}>{o.status}</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex gap-8">
                        <button className="btn btn-secondary btn-sm" onClick={() => setViewOrder(o)}>👁️ View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteItem(o)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Order" size="lg">
        <CreateOrderForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* View Order Modal */}
      {viewOrder && (
        <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title={`Order #${String(viewOrder.id).padStart(5, '0')}`} size="lg">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>CUSTOMER</div>
              <div style={{ fontWeight: 600 }}>{viewOrder.customer?.full_name}</div>
              <div style={{ fontSize: 13, color: 'var(--accent-cyan)' }}>{viewOrder.customer?.email}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>STATUS</div>
              <span className={`badge ${STATUS_BADGES[viewOrder.status] || 'badge-gray'}`}>{viewOrder.status}</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>ORDER DATE</div>
              <div style={{ fontWeight: 500 }}>{new Date(viewOrder.created_at).toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>NOTES</div>
              <div style={{ fontSize: 14 }}>{viewOrder.notes || <span className="text-muted">None</span>}</div>
            </div>
          </div>

          <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 14, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Items</div>
          <div className="table-wrapper" style={{ marginBottom: 20 }}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {viewOrder.items?.map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.product?.name || `Product #${item.product_id}`}</td>
                    <td><code className="sku">{item.product?.sku}</code></td>
                    <td><span className="badge badge-blue">{item.quantity}</span></td>
                    <td>{formatCurrency(item.unit_price)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>
                      {formatCurrency(parseFloat(item.unit_price) * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="order-total-box">
            <div className="label">Order Total</div>
            <div className="amount">{formatCurrency(viewOrder.total_amount)}</div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deleteItem}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
        message={`Cancel order #${deleteItem?.id ? String(deleteItem.id).padStart(5, '0') : ''}? Stock will be automatically restored.`}
        loading={deleting}
      />
    </div>
  );
}
