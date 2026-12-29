import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import FormField from '../components/FormField.jsx';
import { ApiError } from '../services/apiClient.js';
import { hasErrors, validateRegister } from '../utils/validation.js';

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();

  const [values, setValues] = useState({ displayName: '', studyProgram: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);
    const clientErrors = validateRegister(values);
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      const user = await register({
        displayName: values.displayName.trim(),
        studyProgram: values.studyProgram.trim() || null,
        email: values.email.trim(),
        password: values.password,
      });
      showFlash(`Welcome, ${user.displayName}! You can now book rooms and join study groups.`);
      navigate('/');
    } catch (error) {
      if (error instanceof ApiError && hasErrors(error.fieldErrors)) setErrors(error.fieldErrors);
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout auth-layout-single">
      <div className="auth-panel">
        <h1>Create account</h1>
        <p className="text-muted">Your name is shown to other students when you book or join a session.</p>

        <form onSubmit={handleSubmit} noValidate>
          {formError && <div className="alert alert-danger" role="alert">{formError}</div>}
          <div className="mb-3">
            <FormField id="displayName" label="Name" autoComplete="given-name"
              value={values.displayName} onChange={update('displayName')} error={errors.displayName} />
          </div>
          <div className="mb-3">
            <FormField id="studyProgram" label="Study program" optional placeholder="Information Technology"
              value={values.studyProgram} onChange={update('studyProgram')} error={errors.studyProgram} />
          </div>
          <div className="mb-3">
            <FormField id="email" label="Email" type="email" autoComplete="email"
              value={values.email} onChange={update('email')} error={errors.email} />
          </div>
          <div className="mb-3">
            <FormField id="password" label="Password" type="password" autoComplete="new-password"
              hint="At least 8 characters, including a digit."
              value={values.password} onChange={update('password')} error={errors.password} />
          </div>
          <div className="mb-3">
            <FormField id="confirmPassword" label="Repeat password" type="password" autoComplete="new-password"
              value={values.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} />
          </div>
          <button type="submit" className="btn btn-ink w-100" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
