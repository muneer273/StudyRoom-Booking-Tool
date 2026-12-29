import { Link } from 'react-router';
import { sessionService } from '../services/sessionService.js';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import SessionList from '../components/SessionList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function HomePage() {
  useDocumentTitle('Home');
  const upcoming = useApiData(() => sessionService.getUpcoming(4), []);
  const rooms = useApiData(() => roomService.getAll(), []);

  return (
    <section className="hero">
      <div className="hero-text">
        <h1>Find a room.<br />Start a study group.</h1>
        <p className="lead">
          Book a study room on campus, set the course, topic and time, and let other students join.
          The booking checks that the room is free, so two groups never end up at the same door.
        </p>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-signal btn-lg" to="/sessions/new"><i className="bi bi-plus-lg me-1" />Book a room</Link>
          <Link className="btn btn-outline-ink btn-lg" to="/sessions">Find a study group</Link>
        </div>
        {rooms.data && (
          <p className="hero-note"><i className="bi bi-building" /> {rooms.data.length} rooms available across campus</p>
        )}
      </div>

      <div className="board" aria-labelledby="board-title">
        <h2 id="board-title" className="board-title">Coming up</h2>
        {upcoming.loading && <Loading />}
        <ErrorBox error={upcoming.error} onRetry={upcoming.reload} />
        {upcoming.data && (upcoming.data.length > 0 ? (
          <>
            <SessionList sessions={upcoming.data} />
            <Link className="board-more" to="/sessions">See all sessions</Link>
          </>
        ) : (
          <EmptyState text="No sessions are booked yet.">
            <Link className="btn btn-ink btn-sm" to="/sessions/new">Book the first one</Link>
          </EmptyState>
        ))}
      </div>
    </section>
  );
}
