import { Link, useNavigate, useParams } from 'react-router';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFlash } from '../context/FlashContext.jsx';
import RoomForm from '../components/RoomForm.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';

const NEW_ROOM = { name: '', building: '', capacity: '6', hasScreen: false };

/** Add room (no id in the URL) or edit room (/rooms/:id/edit). Admin only. */
export default function RoomFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'Edit room' : 'Add room');
  const navigate = useNavigate();
  const { showFlash } = useFlash();
  const existing = useApiData(() => (isEdit ? roomService.getById(id) : Promise.resolve(null)), [id]);

  if (existing.loading) return <Loading />;
  if (existing.error) return <ErrorBox error={existing.error} onRetry={existing.reload} />;

  const room = existing.data?.room;
  const initialValues = room
    ? { name: room.name, building: room.building, capacity: String(room.capacity), hasScreen: room.hasScreen }
    : NEW_ROOM;

  async function handleSubmit(dto) {
    const saved = isEdit ? await roomService.update(id, dto) : await roomService.create(dto);
    showFlash(isEdit ? 'Room saved.' : `${saved.name} was added.`);
    navigate(`/rooms/${saved.roomId}`);
  }

  const backTo = isEdit ? `/rooms/${id}` : '/rooms';
  return (
    <>
      <nav className="back-link"><Link to={backTo}><i className="bi bi-arrow-left" /> {isEdit ? 'Back to the room' : 'All rooms'}</Link></nav>
      <div className="form-head">
        <h1>{isEdit ? 'Edit room' : 'Add room'}</h1>
        <p className="text-muted">
          {isEdit ? 'Capacity cannot be lower than what upcoming sessions in the room allow.' : 'The room can be booked as soon as it is added.'}
        </p>
      </div>
      <RoomForm initialValues={initialValues} submitLabel={isEdit ? 'Save changes' : 'Add room'} cancelTo={backTo} onSubmit={handleSubmit} />
    </>
  );
}
