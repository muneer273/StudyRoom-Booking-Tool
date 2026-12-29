using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.DTOs;
using StudyRoomBooking.Api.Services;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>The logged-in student's profile and sessions ("My page").</summary>
[Route("api/profile")]
[Authorize]
public class ProfileController : ApiControllerBase
{
    private readonly ICurrentStudentService _currentStudent;
    private readonly IStudentRepository _studentRepository;
    private readonly IStudySessionRepository _sessionRepository;
    private readonly ILogger<ProfileController> _logger;

    public ProfileController(ICurrentStudentService currentStudent, IStudentRepository studentRepository,
        IStudySessionRepository sessionRepository, ILogger<ProfileController> logger)
    {
        _currentStudent = currentStudent;
        _studentRepository = studentRepository;
        _sessionRepository = sessionRepository;
        _logger = logger;
    }

    // GET /api/profile
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var sessions = await _sessionRepository.GetForStudent(student.StudentId);
        if (sessions == null)
        {
            _logger.LogError("[ProfileController] Sessions could not be loaded for student {Id}", student.StudentId);
            return Problem(detail: "Your sessions could not be loaded.", statusCode: StatusCodes.Status500InternalServerError);
        }

        var user = new UserDto(student.StudentId, CurrentEmail, student.DisplayName, student.StudyProgram, CurrentRoles);
        var organized = sessions.Where(s => s.OrganizerId == student.StudentId).Select(s => s.ToSummaryDto()).ToList();
        var joined = sessions.Where(s => s.OrganizerId != student.StudentId).Select(s => s.ToSummaryDto()).ToList();
        return Ok(new ProfileDto(user, organized, joined));
    }

    // PUT /api/profile
    [HttpPut]
    public async Task<IActionResult> Update(ProfileUpdateDto dto)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        student.DisplayName = dto.DisplayName.Trim();
        student.StudyProgram = string.IsNullOrWhiteSpace(dto.StudyProgram) ? null : dto.StudyProgram.Trim();

        if (!await _studentRepository.Update(student))
            return Problem(detail: "Your profile could not be saved. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);

        _logger.LogInformation("[ProfileController] Student {Id} updated profile", student.StudentId);
        return Ok(new UserDto(student.StudentId, CurrentEmail, student.DisplayName, student.StudyProgram, CurrentRoles));
    }
}
