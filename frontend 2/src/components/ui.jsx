/* Small reusable UI building blocks */

export function StatCard({ icon, label, value, tone = 'teal', hint }) {
  return (
    <div className="pc-card stat-card">
      <div className={`stat-icon tone-${tone}`}><i className={`bi ${icon}`} /></div>
      <div className="min-w-0">
        <div className="small-label">{label}</div>
        <div className="stat-value">{value ?? '—'}</div>
        {hint && <div className="text-muted small">{hint}</div>}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  if (!status) return null;
  return <span className={`status status-${status}`}>{status.replace('_', ' ')}</span>;
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
      <div>
        <h3 className="mb-1">{title}</h3>
        {subtitle && <div className="text-muted">{subtitle}</div>}
      </div>
      <div className="d-flex gap-2 flex-wrap">{children}</div>
    </div>
  );
}

export function Loader({ text = 'Loading...' }) {
  return (
    <div className="text-center text-muted py-5">
      <div className="spinner-border text-primary mb-2" role="status" />
      <div>{text}</div>
    </div>
  );
}

export function EmptyState({ icon = 'bi-inbox', title = 'Nothing here yet', children }) {
  return (
    <div className="empty-state">
      <i className={`bi ${icon}`} />
      <div className="fw-semibold text-dark">{title}</div>
      {children && <div className="mt-1 small">{children}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, size }) {
  return (
    <div className="pc-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`pc-modal ${size || ''}`} role="dialog" aria-modal="true">
        <div className="pc-modal-header">
          <h5 className="mb-0">{title}</h5>
          <button className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="pc-modal-body">{children}</div>
        {footer && <div className="pc-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, error, children, className = 'mb-3' }) {
  return (
    <div className={className}>
      {label && <label className="form-label">{label}</label>}
      {children}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export function SampleDataBanner() {
  return (
    <div className="sample-banner mb-3">
      <i className="bi bi-info-circle me-1" /> Demo environment: names, pets and records shown are <b>sample data</b> for presentation.
    </div>
  );
}
