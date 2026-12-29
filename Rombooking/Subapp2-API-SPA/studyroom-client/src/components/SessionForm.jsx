import { useState } from 'react';
import { Link } from 'react-router';
import FormField from './FormField.jsx';
import { hasErrors, validateSession } from '../utils/validation.js';
import { fromInputDateTime } from '../utils/format.js';
import { ApiError } from '../services/apiClient.js';

/**
 * Create/edit form for a study session. Validates on the client first, then calls onSubmit(dto).
 * Errors from the server (e.g. "room already booked") are shown on the matching field.
 */
export default function SessionForm({ initialValues, rooms, submitLabel, cancelTo, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (event) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      // Remove the field's error as soon as the user changes it
      if (errors[field]) setErrors(({ [field]: _removed, ...rest }) => rest);
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validateSession(values);
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      await onSubmit({
        courseCode: values.courseCode.trim(),
        subject: values.subject.trim(),
        topic: values.topic.trim(),
        description: values.description.trim() || null,
        roomId: Number(values.roomId),
        startTime: fromInputDateTime(values.startTime),
        endTime: fromInputDateTime(values.endTime),
        maxParticipants: Number(values.maxParticipants),
      });
    } catch (error) {
      // Field errors go under the fields; anything else is shown above the form
      if (error instanceof ApiError && hasErrors(error.fieldErrors)) setErrors(error.fieldErrors);
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate>
      {formError && <div className="alert alert-danger" role="alert">{formError}</div>}

      <fieldset>
        <legend>What you will study</legend>
        <div className="row g-3">
          <div className="col-sm-4">
            <FormField id="courseCode" label="Course code" placeholder="ITPE3200"
              value={values.courseCode} onChange={update('courseCode')} error={errors.courseCode} />
          </div>
          <div className="col-sm-8">
            <FormField id="subject" label="Subject" placeholder="Web Applications"
              value={values.subject} onChange={update('subject')} error={errors.subject} />
          </div>
          <div className="col-12">
            <FormField id="topic" label="Topic" placeholder="Exam prep, a lab, a chapter…"
              value={values.topic} onChange={update('topic')} error={errors.topic} />
          </div>
          <div className="col-12">
            <FormField id="description" label="Description" optional as="textarea" rows={3}
              placeholder="What should people bring or prepare?"
              value={values.description} onChange={update('description')} error={errors.description} />
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Where and when</legend>
        <div className="row g-3">
          <div className="col-12">
            <FormField id="roomId" label="Room" as="select" value={values.roomId} onChange={update('roomId')} error={errors.roomId}>
              <option value="0">Choose a room</option>
              {rooms.map((r) => (
                <option key={r.roomId} value={r.roomId}>{r.name} – {r.building} ({r.capacity} seats)</option>
              ))}
            </FormField>
          </div>
          <div className="col-sm-6">
            <FormField id="startTime" label="Start time" type="datetime-local"
              value={values.startTime} onChange={update('startTime')} error={errors.startTime} />
          </div>
          <div className="col-sm-6">
            <FormField id="endTime" label="End time" type="datetime-local"
              value={values.endTime} onChange={update('endTime')} error={errors.endTime} />
          </div>
          <div className="col-sm-4">
            <FormField id="maxParticipants" label="Max participants" type="number" min={2} max={50}
              value={values.maxParticipants} onChange={update('maxParticipants')} error={errors.maxParticipants} />
          </div>
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-ink" disabled={submitting}>
          <i className="bi bi-check-lg me-1" />{submitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn-outline-ink">Cancel</Link>
      </div>
    </form>
  );
}
