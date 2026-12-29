/** Error message for a failed request, with an optional retry button. */
export default function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="alert alert-danger d-flex align-items-center gap-3 flex-wrap" role="alert">
      <span><i className="bi bi-exclamation-triangle-fill me-2" />{error.message}</span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}
