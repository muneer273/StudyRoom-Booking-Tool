/** Shown when a list has no items. Children are the actions the user can take next. */
export default function EmptyState({ icon = 'bi-calendar-plus', text, children }) {
  return (
    <div className="empty-state">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <p>{text}</p>
      {children && <div className="d-flex gap-2 justify-content-center flex-wrap">{children}</div>}
    </div>
  );
}
