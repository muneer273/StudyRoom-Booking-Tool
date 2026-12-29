import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { sessionService } from '../services/sessionService.js';
import { messageService } from '../services/messageService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import StatusPage from '../components/StatusPage.jsx';
import ConfirmPanel from '../components/ConfirmPanel.jsx';
import { formatLongDay, formatStamp, formatTimeRange, plural } from '../utils/format.js';
import { validateMessage } from '../utils/validation.js';

export default function SessionDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();
  const location = useLocation();

  const details = useApiData(() => sessionService.getById(id), [id]);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [messageError, setMessageError] = useState(null);
  const [editing, setEditing] = useState(null); // { messageId, content }

  const d = details.data;
  useDocumentTitle(d ? `${d.session.courseCode} – ${d.session.topic}` : 'Study session');

  if (details.loading && !d) return <Loading />;
  if (details.error?.status === 404) {
    return <StatusPage code="404" title="This session does not exist">It may have been deleted, or the link is wrong.</StatusPage>;
  }
  if (details.error) return <ErrorBox error={details.error} onRetry={details.reload} />;
  if (!d) return null;

  const s = d.session;

  /** Runs an action that returns updated details (join/leave), or reloads afterwards.
   *  Returns true when it succeeded, so the caller can reset its form. */
  async function run(action, successText) {
    setActionError(null);
    setBusy(true);
    try {
      const updated = await action();
      if (updated) details.setData(updated);
      else details.reload();
      if (successText) showFlash(successText);
      return true;
    } catch (error) {
      setActionError(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await sessionService.remove(s.studySessionId);
      showFlash('The session was deleted and the room is free again.');
      navigate('/sessions');
    } catch (error) {
      setActionError(error.message);
      setConfirmDelete(false);
      setBusy(false);
    }
  }

  async function handlePostMessage(event) {
    event.preventDefault();
    const error = validateMessage(newMessage);
    setMessageError(error);
    if (error) return;
    if (await run(() => messageService.create(s.studySessionId, newMessage.trim()))) setNewMessage('');
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    const error = validateMessage(editing.content);
    if (error) {
      setActionError(error);
      return;
    }
    if (await run(() => messageService.update(editing.messageId, editing.content.trim()), 'Message updated.')) setEditing(null);
  }

  return (
    <>
      <nav className="back-link"><Link to="/sessions"><i className="bi bi-arrow-left" /> All study sessions</Link></nav>

      <div className="details-grid">
        <article className="details-main">
          <span className="course-code">{s.courseCode}</span>
          <h1>{s.topic}</h1>
          <p className="subject">{s.subject}</p>
          {d.description && <p className="description">{d.description}</p>}

          <dl className="facts">
            <div><dt>Organizer</dt><dd>{s.organizerName}</dd></div>
            <div><dt>Participants</dt><dd>{s.participantCount} of {s.maxParticipants}</dd></div>
            <div><dt>Free spots</dt><dd>{d.spotsLeft > 0 ? d.spotsLeft : 'None'}</dd></div>
          </dl>

          {actionError && <div className="alert alert-danger" role="alert">{actionError}</div>}

          {/* Join / leave area: what is shown depends on who is looking and the session's state */}
          <div className="join-box">
            {!isAuthenticated ? (
              <>
                <p>Log in to join this session and write messages.</p>
                <Link className="btn btn-ink" to="/login" state={{ from: location.pathname }}>Log in to join</Link>
              </>
            ) : d.isOrganizer ? (
              <p><i className="bi bi-star-fill text-warning" /> You organize this session.</p>
            ) : d.isParticipant ? (
              <>
                <p><i className="bi bi-check-circle-fill text-success" /> You have joined this session.</p>
                {!s.isFinished && (
                  <button type="button" className="btn btn-outline-ink" disabled={busy}
                    onClick={() => run(() => sessionService.leave(s.studySessionId), 'You left the session.')}>
                    Leave session
                  </button>
                )}
              </>
            ) : s.isFinished ? (
              <p>This session has finished.</p>
            ) : s.isFull ? (
              <>
                <p>This session is full. Look for another group in the same course.</p>
                <Link className="btn btn-outline-ink" to={`/sessions?search=${encodeURIComponent(s.courseCode)}`}>
                  Other {s.courseCode} sessions
                </Link>
              </>
            ) : (
              d.canJoin && (
                <>
                  <p>{plural(d.spotsLeft, 'spot', 'spots')} left.</p>
                  <button type="button" className="btn btn-signal" disabled={busy}
                    onClick={() => run(() => sessionService.join(s.studySessionId), 'You joined the session. See you there!')}>
                    <i className="bi bi-person-plus me-1" />Join session
                  </button>
                </>
              )
            )}
          </div>

          {d.canManage && !confirmDelete && (
            <div className="form-actions">
              <Link className="btn btn-ink" to={`/sessions/${s.studySessionId}/edit`}><i className="bi bi-pencil me-1" />Edit</Link>
              <button type="button" className="btn btn-outline-danger" onClick={() => setConfirmDelete(true)}>
                <i className="bi bi-trash me-1" />Delete
              </button>
            </div>
          )}
          {confirmDelete && (
            <ConfirmPanel title="Delete this session?" confirmLabel="Delete session" busy={busy}
              onConfirm={handleDelete} onCancel={() => setConfirmDelete(false)}>
              The booking is removed and the room becomes free for others.
              {s.participantCount > 1 && ` ${plural(s.participantCount - 1, 'other student', 'other students')} lose their place, and all messages are removed.`}
            </ConfirmPanel>
          )}

          <section className="participants" aria-labelledby="participants-title">
            <h2 id="participants-title" className="section-title">Participants</h2>
            <ul className="participant-list">
              {d.participants.map((p) => (
                <li key={p.studentId}>
                  <span className="avatar" aria-hidden="true">{p.displayName.charAt(0).toUpperCase() || '?'}</span>
                  <span>{p.displayName}</span>
                  {p.isOrganizer && <span className="badge badge-organizer">Organizer</span>}
                </li>
              ))}
            </ul>
          </section>

          <section id="messages" className="messages" aria-labelledby="messages-title">
            <h2 id="messages-title" className="section-title">Messages</h2>

            {d.messages.length > 0 ? (
              <ul className="message-list">
                {d.messages.map((m) => (
                  <li key={m.messageId} className={`message ${m.canEdit ? 'message-own' : ''}`}>
                    <div className="message-head">
                      <strong>{m.authorName}</strong>
                      <span className="message-time">{formatStamp(m.createdAt)}{m.editedAt ? ' (edited)' : ''}</span>
                    </div>

                    {editing?.messageId === m.messageId ? (
                      <form onSubmit={handleSaveEdit} className="mt-2">
                        <label htmlFor={`edit-${m.messageId}`} className="visually-hidden">Edit message</label>
                        <textarea id={`edit-${m.messageId}`} className="form-control" rows={2} maxLength={1000}
                          value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
                        <div className="message-actions">
                          <button type="submit" className="btn btn-sm btn-ink" disabled={busy}>Save</button>
                          <button type="button" className="btn btn-sm btn-outline-ink" onClick={() => setEditing(null)}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <p className="message-text">{m.content}</p>
                    )}

                    {(m.canEdit || m.canDelete) && editing?.messageId !== m.messageId && (
                      <div className="message-actions">
                        {m.canEdit && (
                          <button type="button" className="link-button link-plain"
                            onClick={() => setEditing({ messageId: m.messageId, content: m.content })}>Edit</button>
                        )}
                        {m.canDelete && (
                          <button type="button" className="link-button" disabled={busy}
                            onClick={() => run(() => messageService.remove(m.messageId), 'Message deleted.')}>Delete</button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No messages yet.</p>
            )}

            {d.isParticipant ? (
              <form className="message-form" onSubmit={handlePostMessage} noValidate>
                <label htmlFor="newMessage" className="form-label">Write a message</label>
                <textarea id="newMessage" className={`form-control ${messageError ? 'is-invalid' : ''}`} rows={2} maxLength={1000}
                  placeholder="Ask a question or share what to prepare"
                  value={newMessage} onChange={(e) => { setNewMessage(e.target.value); setMessageError(null); }} />
                {messageError && <span className="invalid-text">{messageError}</span>}
                <button type="submit" className="btn btn-ink mt-2" disabled={busy}><i className="bi bi-send me-1" />Post message</button>
              </form>
            ) : (
              isAuthenticated && <p className="text-muted small">Join the session to write messages.</p>
            )}
          </section>
        </article>

        {/* The room "door sign": where and when */}
        <aside className="door-sign" aria-label="Room and time">
          <p className="door-sign-room">{s.roomName}</p>
          <p className="door-sign-building">{s.building}</p>
          <div className="door-sign-time">
            <span>{formatLongDay(s.startTime)}</span>
            <strong>{formatTimeRange(s.startTime, s.endTime)}</strong>
          </div>
          {s.isFinished && <p className="door-sign-status">This session has finished.</p>}
          <Link className="door-sign-link" to={`/rooms/${s.roomId}`}>See the room&apos;s schedule</Link>
        </aside>
      </div>
    </>
  );
}
