export function LoadingSpinner() {
  return (
    <div className="loading-wrapper">
      <div className="spinner" />
      <span className="text-muted" style={{ fontSize: 14 }}>Loading...</span>
    </div>
  );
}

export function ErrorAlert({ message }) {
  return (
    <div className="alert alert-error">
      <span>⚠️</span>
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ icon = '📭', title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}

export function ConfirmDialog({ isOpen, onConfirm, onCancel, message, loading }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">⚠️ Confirm Action</h2>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>{message}</p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
