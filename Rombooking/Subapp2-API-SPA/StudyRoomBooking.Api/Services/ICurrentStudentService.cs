using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.Services;

/// <summary>Gives controllers the logged-in student without depending on HttpContext,
/// which keeps the controllers easy to unit test.</summary>
public interface ICurrentStudentService
{
    bool IsAdmin { get; }
    Task<Student?> GetCurrentStudentAsync();
}
