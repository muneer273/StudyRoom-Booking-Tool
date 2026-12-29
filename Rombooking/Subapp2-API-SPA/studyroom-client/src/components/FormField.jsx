/**
 * Label + input + error message. `as` can be "input", "textarea" or "select".
 * Extra props (type, value, onChange, placeholder, min, ...) go to the input element.
 */
export default function FormField({ id, label, error, hint, as = 'input', children, optional = false, ...inputProps }) {
  const Element = as;
  const baseClass = as === 'select' ? 'form-select' : 'form-control';
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <Element
        id={id}
        name={id}
        className={`${baseClass} ${error ? 'is-invalid' : ''}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...inputProps}
      >
        {children}
      </Element>
      {hint && <span id={`${id}-hint`} className="form-text">{hint}</span>}
      {error && <span id={`${id}-error`} className="invalid-text">{error}</span>}
    </div>
  );
}
