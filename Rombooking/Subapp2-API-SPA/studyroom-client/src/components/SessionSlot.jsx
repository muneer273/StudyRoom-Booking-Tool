import { Link } from 'react-router';
import { formatDay, formatTimeRange } from '../utils/format.js';

/** One session shown like an entry on a room's door schedule: time on the left, content on the right. */
export default function SessionSlot({ session }) {
  const s = session;
  return (
    <Link className={`slot ${s.isFinished ? 'slot-past' : ''}`} to={`/sessions/${s.studySessionId}`}>
      <div className="slot-time">
        <span className="slot-day">{formatDay(s.startTime)}</span>
        <span className="slot-hours">{formatTimeRange(s.startTime, s.endTime)}</span>
      </div>
      <div className="slot-body">
        <div className="slot-heading">
          <span className="course-code">{s.courseCode}</span>
          {s.isFinished ? (
            <span className="badge text-bg-secondary">Finished</span>
          ) : (
            s.isFull && <span className="badge badge-full">Full</span>
          )}
        </div>
        <h3 className="slot-topic">{s.topic}</h3>
        <p className="slot-meta">
          <span><i className="bi bi-door-open" /> {s.roomName}</span>
          <span><i className="bi bi-person" /> {s.organizerName}</span>
          <span><i className="bi bi-people" /> {s.participantCount} of {s.maxParticipants} joined</span>
        </p>
      </div>
    </Link>
  );
}
