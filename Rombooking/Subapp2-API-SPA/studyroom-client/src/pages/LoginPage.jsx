import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import FormField from '../components/FormField.jsx';
import { hasErrors, validateLogin } from '../utils/validation.js';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@studyroom.no', password: 'Admin1234' },
  { role: 'Student', email: 'ingrid@studyroom.no', password: 'Student1234' },
  { role: 'Student', email: 'amir@studyroom.no', password: 'Student1234' },
];

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);
    const clientErrors = validateLogin(values);
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      const user = await login(values.email.trim(), values.password);
      showFlash(`Welcome back, ${user.displayName}!`);
      navigate(from, { replace: true });
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-panel">
        <h1>Log in</h1>
        <p className="text-muted">Log in to book rooms, join study groups and write messages.</p>

        <form onSubmit={handleSubmit} noValidate>
          {formError && <div className="alert alert-danger" role="alert">{formError}</div>}
          <div className="mb-3">
            <FormField id="email" label="Email" type="email" autoComplete="username"
              value={values.email} onChange={update('email')} error={errors.email} />
          </div>
          <div className="mb-3">
            <FormField id="password" label="Password" type="password" autoComplete="current-password"
              value={values.password} onChange={update('password')} error={errors.password} />
          </div>
          <button type="submit" className="btn btn-ink w-100" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>

      {/* Demo accounts make it easy for the examiner to test both roles */}
      <aside className="demo-box" aria-label="Demo accounts">
        <h2>Demo accounts</h2>
        <dl>
          {DEMO_ACCOUNTS.map((a) => (
            <div key={a.email}>
              <dt>{a.role}</dt>
              <dd>
                {a.email}<br />{a.password}<br />
                <button type="button" className="demo-fill" onClick={() => setValues({ email: a.email, password: a.password })}>
                  Use this account
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
