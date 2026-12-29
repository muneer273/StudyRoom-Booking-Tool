/** Placeholder while data loads. */
export default function Loading({ text = 'Loading…' }) {
  return (
    <div className="loading" role="status">
      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      {text}
    </div>
  );
}
