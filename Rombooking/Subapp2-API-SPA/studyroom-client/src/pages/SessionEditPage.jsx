import { Link, useNavigate, useParams } from 'react-router';
import { sessionService } from '../services/sessionService.js';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFlash } from '../context/FlashContext.jsx';
import SessionForm from '../components/SessionForm.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import StatusPage from '../components/StatusPage.jsx';
import { toInputDateTime } from '../utils/format.js';

export default function SessionEditPage() {
  useDocumentTitle('Edit session');
  const { id } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useFlash();
  const details = useApiData(() => sessionService.getById(id), [id]);
  const rooms = useApiData(() => roomService.getAll(), []);

  if (details.loading || rooms.loading) return <Loading />;
  if (details.error?.status === 404) return <StatusPage code="404" title="This session does not exist">It may have been deleted.</StatusPage>;
  if (details.error || rooms.error) return <ErrorBox error={details.error ?? rooms.error} onRetry={() => { details.reload(); rooms.reload(); }} />;

  const d = details.data;
  if (!d.canManage) {
    return <StatusPage code="403" title="You do not have access to this">Only the organizer of a session, or an administrator, can change it.</StatusPage>;
  }

  const s = d.session;
  const initialValues = {
    courseCode: s.courseCode,
    subject: s.subject,
    topic: s.topic,
    description: d.description ?? '',
    roomId: String(s.roomId),
    startTime: toInputDateTime(s.startTime),
    endTime: toInputDateTime(s.endTime),
    maxParticipants: String(s.maxParticipants),
  };

  async function handleSubmit(dto) {
    await sessionService.update(s.studySessionId, dto);
    showFlash('Changes saved.');
    navigate(`/sessions/${s.studySessionId}`);
  }

  return (
    <>
      <nav className="back-link"><Link to={`/sessions/${s.studySessionId}`}><i className="bi bi-arrow-left" /> Back to the session</Link></nav>
      <div className="form-head">
        <h1>Edit session</h1>
        <p className="text-muted">If you change the room or time, the booking is checked again.</p>
      </div>
      <SessionForm initialValues={initialValues} rooms={rooms.data} submitLabel="Save changes"
        cancelTo={`/sessions/${s.studySessionId}`} onSubmit={handleSubmit} />
    </>
  );
}
