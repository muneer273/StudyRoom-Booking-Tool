import SessionSlot from './SessionSlot.jsx';

export default function SessionList({ sessions }) {
  return (
    <div className="slot-list">
      {sessions.map((s) => <SessionSlot key={s.studySessionId} session={s} />)}
    </div>
  );
}
