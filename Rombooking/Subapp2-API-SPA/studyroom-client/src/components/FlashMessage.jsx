import { useFlash } from '../context/FlashContext.jsx';

/** Shows the current feedback message from FlashContext, if there is one. */
export default function FlashMessage() {
  const { flash, clearFlash } = useFlash();
  if (!flash) return null;

  const isError = flash.type === 'error';
  return (
    <div className={`alert ${isError ? 'alert-danger' : 'alert-success'} alert-dismissible`} role={isError ? 'alert' : 'status'} key={flash.id}>
      <i className={`bi ${isError ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill'} me-2`} />
      {flash.text}
      <button type="button" className="btn-close" aria-label="Close" onClick={clearFlash} />
    </div>
  );
}
