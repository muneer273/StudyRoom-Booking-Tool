import { Link, useNavigate, useSearchParams } from 'react-router';
import { sessionService } from '../services/sessionService.js';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFlash } from '../context/FlashContext.jsx';
import SessionForm from '../components/SessionForm.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import { tomorrowAt } from '../utils/format.js';

export default function SessionCreatePage() {
  useDocumentTitle('Book a room');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { showFlash } = useFlash();
  const rooms = useApiData(() => roomService.getAll(), []);

  const initialValues = {
    courseCode: '',
    subject: '',
    topic: '',
    description: '',
    roomId: params.get('roomId') ?? '0',
    startTime: tomorrowAt(10),
    endTime: tomorrowAt(12),
    maxParticipants: '6',
  };

  async function handleSubmit(dto) {
    const created = await sessionService.create(dto);
    showFlash(`Booked: ${created.session.courseCode} – ${created.session.topic}. You are on the participant list.`);
    navigate(`/sessions/${created.session.studySessionId}`);
  }

  return (
    <>
      <nav className="back-link"><Link to="/sessions"><i className="bi bi-arrow-left" /> All study sessions</Link></nav>
      <div className="form-head">
        <h1>Book a room</h1>
        <p className="text-muted">You join the session automatically. Others can find it by course code and join you.</p>
      </div>

      {rooms.loading && <Loading text="Loading rooms…" />}
      <ErrorBox error={rooms.error} onRetry={rooms.reload} />
      {rooms.data && (
        <SessionForm initialValues={initialValues} rooms={rooms.data} submitLabel="Book room" cancelTo="/sessions" onSubmit={handleSubmit} />
      )}
    </>
  );
}
