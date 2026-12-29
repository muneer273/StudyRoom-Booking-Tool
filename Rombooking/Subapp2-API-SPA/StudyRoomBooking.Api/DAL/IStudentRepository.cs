using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.DAL;

/// <summary>Data access for student profiles.</summary>
public interface IStudentRepository
{
    Task<Student?> GetByUserId(string userId);
    Task<Student?> GetById(int id);
    Task<bool> Create(Student student);
    Task<bool> Update(Student student);
}
