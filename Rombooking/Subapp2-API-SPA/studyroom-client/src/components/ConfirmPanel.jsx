/** Inline "are you sure?" box for destructive actions. */
export default function ConfirmPanel({ title, children, confirmLabel, onConfirm, onCancel, busy = false }) {
  return (
    <div className="confirm-box" role="alertdialog" aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{children}</p>
      <div className="form-actions mt-3">
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          <i className="bi bi-trash me-1" />{busy ? 'Deleting…' : confirmLabel}
        </button>
        <button type="button" className="btn btn-outline-ink" onClick={onCancel} disabled={busy}>Keep it</button>
      </div>
    </div>
  );
}
