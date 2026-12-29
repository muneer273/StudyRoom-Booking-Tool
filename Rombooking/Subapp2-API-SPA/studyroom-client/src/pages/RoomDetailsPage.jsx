import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import SessionList from '../components/SessionList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusPage from '../components/StatusPage.jsx';
import ConfirmPanel from '../components/ConfirmPanel.jsx';

export default function RoomDetailsPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();
  const details = useApiData(() => roomService.getById(id), [id]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  useDocumentTitle(details.data?.room.name ?? 'Room');

  if (details.loading) return <Loading />;
  if (details.error?.status === 404) return <StatusPage code="404" title="This room does not exist">It may have been deleted.</StatusPage>;
  if (details.error) return <ErrorBox error={details.error} onRetry={details.reload} />;

  const { room, upcomingSessions } = details.data;

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await roomService.remove(room.roomId);
      showFlash(`${room.name} was deleted.`);
      navigate('/rooms');
    } catch (error) {
      setDeleteError(error.message); // e.g. 409: the room still has bookings
      setConfirmDelete(false);
      setDeleting(false);
    }
  }

  return (
    <>
      <nav className="back-link"><Link to="/rooms"><i className="bi bi-arrow-left" /> All rooms</Link></nav>

      <div className="page-head">
        <div>
          <h1>{room.name}</h1>
          <p className="room-facts">
            <span><i className="bi bi-building" /> {room.building}</span>
            <span><i className="bi bi-people" /> {room.capacity} seats</span>
            <span><i className="bi bi-display" /> {room.hasScreen ? 'Screen' : 'No screen'}</span>
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {isAdmin && (
            <>
              <Link className="btn btn-outline-ink" to={`/rooms/${room.roomId}/edit`}><i className="bi bi-pencil me-1" />Edit</Link>
              <button type="button" className="btn btn-outline-danger" onClick={() => setConfirmDelete(true)}><i className="bi bi-trash me-1" />Delete</button>
            </>
          )}
          <Link className="btn btn-signal" to={`/sessions/new?roomId=${room.roomId}`}><i className="bi bi-plus-lg me-1" />Book this room</Link>
        </div>
      </div>

      {deleteError && <div className="alert alert-danger" role="alert">{deleteError}</div>}
      {confirmDelete && (
        <ConfirmPanel title={`Delete ${room.name}?`} confirmLabel="Delete room" busy={deleting}
          onConfirm={handleDelete} onCancel={() => setConfirmDelete(false)}>
          The room is removed and can no longer be booked. Rooms with bookings cannot be deleted.
        </ConfirmPanel>
      )}

      <h2 className="section-title">Booked times</h2>
      {upcomingSessions.length > 0 ? (
        <SessionList sessions={upcomingSessions} />
      ) : (
        <EmptyState icon="bi-calendar-check" text="This room has no upcoming bookings. It is free whenever you need it.">
          <Link className="btn btn-ink" to={`/sessions/new?roomId=${room.roomId}`}>Book this room</Link>
        </EmptyState>
      )}
    </>
  );
}
