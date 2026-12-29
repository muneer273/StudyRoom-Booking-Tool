import { useState } from 'react';
import { Link } from 'react-router';
import FormField from './FormField.jsx';
import { hasErrors, validateRoom } from '../utils/validation.js';
import { ApiError } from '../services/apiClient.js';

/** Create/edit form for rooms (admin). */
export default function RoomForm({ initialValues, submitLabel, cancelTo, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validateRoom(values);
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        building: values.building.trim(),
        capacity: Number(values.capacity),
        hasScreen: values.hasScreen,
      });
    } catch (error) {
      if (error instanceof ApiError && hasErrors(error.fieldErrors)) setErrors(error.fieldErrors);
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate>
      {formError && <div className="alert alert-danger" role="alert">{formError}</div>}
      <div className="row g-3">
        <div className="col-sm-6">
          <FormField id="name" label="Name" placeholder="Group room 4.12"
            value={values.name} onChange={update('name')} error={errors.name} />
        </div>
        <div className="col-sm-6">
          <FormField id="building" label="Building" placeholder="Pilestredet 35"
            value={values.building} onChange={update('building')} error={errors.building} />
        </div>
        <div className="col-sm-4">
          <FormField id="capacity" label="Capacity" type="number" min={1} max={50}
            value={values.capacity} onChange={update('capacity')} error={errors.capacity} />
        </div>
        <div className="col-sm-8 d-flex align-items-end">
          <div className="form-check mb-2">
            <input id="hasScreen" type="checkbox" className="form-check-input"
              checked={values.hasScreen} onChange={update('hasScreen')} />
            <label htmlFor="hasScreen" className="form-check-label">Has a screen</label>
          </div>
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-ink" disabled={submitting}>
          <i className="bi bi-check-lg me-1" />{submitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn-outline-ink">Cancel</Link>
      </div>
    </form>
  );
}
