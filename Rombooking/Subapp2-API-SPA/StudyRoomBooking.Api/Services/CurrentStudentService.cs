using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.Infrastructure;
using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.Services;

/// <summary>Looks up the student profile of the user identified by the JWT in the current request.</summary>
public class CurrentStudentService : ICurrentStudentService
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IStudentRepository _students;

    public CurrentStudentService(IHttpContextAccessor httpContextAccessor, IStudentRepository students)
    {
        _httpContextAccessor = httpContextAccessor;
        _students = students;
    }

    public bool IsAdmin => _httpContextAccessor.HttpContext?.User.IsInRole(Roles.Admin) ?? false;

    public async Task<Student?> GetCurrentStudentAsync()
    {
        var userId = _httpContextAccessor.HttpContext?.User.FindFirst(TokenClaims.Subject)?.Value;
        if (string.IsNullOrEmpty(userId))
            return null;

        return await _students.GetByUserId(userId);
    }
}
