import { Link } from 'react-router';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function RoomsPage() {
  useDocumentTitle('Rooms');
  const { isAdmin } = useAuth();
  const rooms = useApiData(() => roomService.getAll(), []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Rooms</h1>
          <p className="text-muted mb-0">Study rooms you can book on campus. Open a room to see when it is taken.</p>
        </div>
        {isAdmin && <Link className="btn btn-signal" to="/rooms/new"><i className="bi bi-plus-lg me-1" />Add room</Link>}
      </div>

      {rooms.loading && <Loading text="Loading rooms…" />}
      <ErrorBox error={rooms.error} onRetry={rooms.reload} />

      {rooms.data && (rooms.data.length > 0 ? (
        <div className="table-responsive room-table">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Room</th>
                <th scope="col">Building</th>
                <th scope="col" className="text-end">Seats</th>
                <th scope="col">Screen</th>
                <th scope="col" className="text-end">Upcoming bookings</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rooms.data.map((room) => (
                <tr key={room.roomId}>
                  <td className="fw-semibold">{room.name}</td>
                  <td>{room.building}</td>
                  <td className="text-end">{room.capacity}</td>
                  <td>{room.hasScreen ? <><i className="bi bi-display" aria-hidden="true" /><span className="ms-1">Yes</span></> : <span className="text-muted">No</span>}</td>
                  <td className="text-end">{room.upcomingBookings}</td>
                  <td className="text-end text-nowrap">
                    <Link className="btn btn-sm btn-outline-ink me-1" to={`/rooms/${room.roomId}`}>Schedule</Link>
                    <Link className="btn btn-sm btn-ink" to={`/sessions/new?roomId=${room.roomId}`}>Book</Link>
                    {isAdmin && (
                      <Link className="btn btn-sm btn-outline-ink ms-1" to={`/rooms/${room.roomId}/edit`} aria-label={`Edit ${room.name}`}>
                        <i className="bi bi-pencil" />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="bi-building" text="No rooms are registered yet.">
          {isAdmin && <Link className="btn btn-ink" to="/rooms/new">Add the first room</Link>}
        </EmptyState>
      ))}
    </>
  );
}
