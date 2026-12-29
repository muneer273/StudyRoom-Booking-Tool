using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.DTOs;
using StudyRoomBooking.Api.Services;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>Study sessions: list with filters and details (everyone), book/edit/delete (organizer or admin),
/// join and leave (logged-in students). Business rules are enforced by IBookingService.</summary>
[Route("api/sessions")]
public class SessionsController : ApiControllerBase
{
    private readonly IStudySessionRepository _sessionRepository;
    private readonly IBookingService _bookingService;
    private readonly ICurrentStudentService _currentStudent;
    private readonly ILogger<SessionsController> _logger;

    public SessionsController(IStudySessionRepository sessionRepository, IBookingService bookingService,
        ICurrentStudentService currentStudent, ILogger<SessionsController> logger)
    {
        _sessionRepository = sessionRepository;
        _bookingService = bookingService;
        _currentStudent = currentStudent;
        _logger = logger;
    }

    // GET /api/sessions?search=ITPE&building=...&roomId=1&date=2026-11-02&onlyAvailable=true&includeFinished=false
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] SessionFilterDto filter)
    {
        var sessions = await _sessionRepository.GetFiltered(filter.ToQuery());
        if (sessions == null)
        {
            _logger.LogError("[SessionsController] Session list could not be loaded");
            return Problem(detail: "The study sessions could not be loaded.", statusCode: StatusCodes.Status500InternalServerError);
        }
        return Ok(sessions.Select(s => s.ToSummaryDto()));
    }

    // GET /api/sessions/upcoming?count=4
    [HttpGet("upcoming")]
    public async Task<IActionResult> GetUpcoming(int count = 4)
    {
        var sessions = await _sessionRepository.GetUpcoming(Math.Clamp(count, 1, 20));
        if (sessions == null)
            return Problem(detail: "The upcoming sessions could not be loaded.", statusCode: StatusCodes.Status500InternalServerError);

        return Ok(sessions.Select(s => s.ToSummaryDto()));
    }

    // GET /api/sessions/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var details = await BuildDetailsAsync(id);
        if (details == null)
        {
            _logger.LogWarning("[SessionsController] Session {Id} not found", id);
            return Problem(detail: "The session does not exist.", statusCode: StatusCodes.Status404NotFound);
        }
        return Ok(details);
    }

    // POST /api/sessions
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create(SessionUpsertDto dto)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var session = dto.ToEntity();
        var result = await _bookingService.CreateSessionAsync(session, student.StudentId);
        if (!result.Succeeded)
            return FailureResponse(result);

        var details = await BuildDetailsAsync(session.StudySessionId);
        return CreatedAtAction(nameof(GetById), new { id = session.StudySessionId }, details);
    }

    // PUT /api/sessions/5
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, SessionUpsertDto dto)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.UpdateSessionAsync(dto.ToEntity(id), student.StudentId, _currentStudent.IsAdmin);
        if (!result.Succeeded)
            return FailureResponse(result);

        return Ok(await BuildDetailsAsync(id));
    }

    // DELETE /api/sessions/5
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.DeleteSessionAsync(id, student.StudentId, _currentStudent.IsAdmin);
        if (!result.Succeeded)
            return FailureResponse(result);

        return NoContent();
    }

    // POST /api/sessions/5/join
    [HttpPost("{id:int}/join")]
    [Authorize]
    public async Task<IActionResult> Join(int id)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.JoinSessionAsync(id, student.StudentId);
        if (!result.Succeeded)
            return FailureResponse(result);

        return Ok(await BuildDetailsAsync(id));
    }

    // POST /api/sessions/5/leave
    [HttpPost("{id:int}/leave")]
    [Authorize]
    public async Task<IActionResult> Leave(int id)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.LeaveSessionAsync(id, student.StudentId);
        if (!result.Succeeded)
            return FailureResponse(result);

        return Ok(await BuildDetailsAsync(id));
    }

    /// <summary>Loads a session and adds the flags for the current user.</summary>
    private async Task<SessionDetailsDto?> BuildDetailsAsync(int id)
    {
        var session = await _sessionRepository.GetById(id);
        if (session == null)
            return null;

        var student = await _currentStudent.GetCurrentStudentAsync();
        var isAdmin = _currentStudent.IsAdmin;
        var canManage = _bookingService.CanManageSession(session, student?.StudentId, isAdmin);
        return session.ToDetailsDto(student?.StudentId, isAdmin, canManage);
    }
}
