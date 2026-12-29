using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.DAL;

/// <summary>CRUD for rooms.</summary>
public interface IRoomRepository
{
    Task<IEnumerable<Room>?> GetAll();
    Task<Room?> GetById(int id);
    Task<bool> Create(Room room);
    Task<bool> Update(Room room);
    Task<bool> Delete(int id);
}
