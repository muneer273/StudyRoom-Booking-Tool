using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.DAL;

/// <summary>CRUD for messages in study sessions.</summary>
public interface IMessageRepository
{
    Task<Message?> GetById(int id);
    Task<bool> Create(Message message);
    Task<bool> Update(Message message);
    Task<bool> Delete(int id);
}
