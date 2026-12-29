using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.DTOs;
using StudyRoomBooking.Api.Services;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>Messages inside a study session. Participants post; authors edit; authors or admins delete.</summary>
[Route("api/messages")]
[Authorize]
public class MessagesController : ApiControllerBase
{
    private readonly IBookingService _bookingService;
    private readonly ICurrentStudentService _currentStudent;
    private readonly ILogger<MessagesController> _logger;

    public MessagesController(IBookingService bookingService, ICurrentStudentService currentStudent,
        ILogger<MessagesController> logger)
    {
        _bookingService = bookingService;
        _currentStudent = currentStudent;
        _logger = logger;
    }

    // POST /api/sessions/5/messages  (absolute route: the message belongs to a session)
    [HttpPost("/api/sessions/{sessionId:int}/messages")]
    public async Task<IActionResult> Create(int sessionId, MessageUpsertDto dto)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.PostMessageAsync(sessionId, student.StudentId, dto.Content);
        if (!result.Succeeded)
        {
            _logger.LogWarning("[MessagesController] Message rejected in session {SessionId}: {Error}", sessionId, result.FirstError);
            return FailureResponse(result);
        }
        return NoContent();
    }

    // PUT /api/messages/12
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, MessageUpsertDto dto)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.UpdateMessageAsync(id, student.StudentId, dto.Content);
        if (!result.Succeeded)
            return FailureResponse(result);

        return NoContent();
    }

    // DELETE /api/messages/12
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        var result = await _bookingService.DeleteMessageAsync(id, student.StudentId, _currentStudent.IsAdmin);
        if (!result.Succeeded)
            return FailureResponse(result);

        return NoContent();
    }
}
