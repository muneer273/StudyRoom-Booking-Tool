import { useState } from 'react';
import { Link } from 'react-router';
import { profileService } from '../services/profileService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import SessionList from '../components/SessionList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FormField from '../components/FormField.jsx';
import { ApiError } from '../services/apiClient.js';
import { hasErrors, validateProfile } from '../utils/validation.js';

export default function ProfilePage() {
  useDocumentTitle('My page');
  const { updateUser } = useAuth();
  const { showFlash } = useFlash();
  const profile = useApiData(() => profileService.get(), []);
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ displayName: '', studyProgram: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (profile.loading && !profile.data) return <Loading />;
  if (profile.error) return <ErrorBox error={profile.error} onRetry={profile.reload} />;

  const { user, organizedSessions, joinedSessions } = profile.data;

  function startEditing() {
    setValues({ displayName: user.displayName, studyProgram: user.studyProgram ?? '' });
    setErrors({});
    setEditing(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    const clientErrors = validateProfile(values);
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSaving(true);
    try {
      const updated = await profileService.update({
        displayName: values.displayName.trim(),
        studyProgram: values.studyProgram.trim() || null,
      });
      updateUser(updated);
      profile.setData({ ...profile.data, user: updated });
      setEditing(false);
      showFlash('Profile saved.');
    } catch (error) {
      setErrors(error instanceof ApiError && hasErrors(error.fieldErrors) ? error.fieldErrors : { displayName: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {editing ? (
        <form className="form-panel mb-5" onSubmit={handleSave} noValidate>
          <h1 className="h2">Edit profile</h1>
          <div className="row g-3">
            <div className="col-sm-6">
              <FormField id="displayName" label="Name" value={values.displayName}
                onChange={(e) => setValues({ ...values, displayName: e.target.value })} error={errors.displayName} />
            </div>
            <div className="col-sm-6">
              <FormField id="studyProgram" label="Study program" optional value={values.studyProgram}
                onChange={(e) => setValues({ ...values, studyProgram: e.target.value })} error={errors.studyProgram} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-ink" disabled={saving}><i className="bi bi-check-lg me-1" />{saving ? 'Saving…' : 'Save profile'}</button>
            <button type="button" className="btn btn-outline-ink" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="page-head">
          <div>
            <h1>{user.displayName}</h1>
            <p className="room-facts">
              <span><i className="bi bi-envelope" /> {user.email}</span>
              {user.studyProgram && <span><i className="bi bi-mortarboard" /> {user.studyProgram}</span>}
            </p>
          </div>
          <button type="button" className="btn btn-outline-ink" onClick={startEditing}><i className="bi bi-pencil me-1" />Edit profile</button>
        </div>
      )}

      <h2 className="section-title">Sessions you organize</h2>
      <div className="mb-5">
        {organizedSessions.length > 0 ? (
          <SessionList sessions={organizedSessions} />
        ) : (
          <EmptyState text="You have not booked any rooms yet.">
            <Link className="btn btn-ink" to="/sessions/new">Book a room</Link>
          </EmptyState>
        )}
      </div>

      <h2 className="section-title">Sessions you have joined</h2>
      {joinedSessions.length > 0 ? (
        <SessionList sessions={joinedSessions} />
      ) : (
        <EmptyState icon="bi-people" text="You have not joined any sessions yet.">
          <Link className="btn btn-ink" to="/sessions">Find a study group</Link>
        </EmptyState>
      )}
    </>
  );
}
