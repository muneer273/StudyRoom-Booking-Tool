using System.ComponentModel.DataAnnotations;

namespace StudyRoomBooking.Api.DTOs;

/// <summary>A session in lists (sessions page, front page, room schedule, profile).</summary>
public record SessionSummaryDto(
    int StudySessionId,
    string CourseCode,
    string Subject,
    string Topic,
    DateTime StartTime,
    DateTime EndTime,
    int MaxParticipants,
    int ParticipantCount,
    bool IsFull,
    bool IsFinished,
    int RoomId,
    string RoomName,
    string Building,
    int OrganizerId,
    string OrganizerName);

public record ParticipantDto(int StudentId, string DisplayName, DateTime JoinedAt, bool IsOrganizer);

public record MessageDto(int MessageId, string Content, DateTime CreatedAt, DateTime? EditedAt,
    int AuthorId, string AuthorName, bool CanEdit, bool CanDelete);

/// <summary>GET /api/sessions/{id}: the session plus flags for the current user, so the client
/// knows which buttons to show. The server still checks every action.</summary>
public record SessionDetailsDto(
    SessionSummaryDto Session,
    string? Description,
    IEnumerable<ParticipantDto> Participants,
    IEnumerable<MessageDto> Messages,
    int SpotsLeft,
    bool IsParticipant,
    bool IsOrganizer,
    bool CanManage,
    bool CanJoin);

/// <summary>Query string for GET /api/sessions. All filters are optional and combined.</summary>
public class SessionFilterDto
{
    public string? Search { get; set; }
    public string? Building { get; set; }
    public int? RoomId { get; set; }
    public DateTime? Date { get; set; }
    public bool OnlyAvailable { get; set; }
    public bool IncludeFinished { get; set; }
}

/// <summary>POST /api/sessions and PUT /api/sessions/{id}.</summary>
public class SessionUpsertDto : IValidatableObject
{
    [Required(ErrorMessage = "Enter a course code.")]
    [RegularExpression(@"^[A-Za-z]{3,5}\d{4}$", ErrorMessage = "Use a course code like ITPE3200.")]
    public string CourseCode { get; set; } = string.Empty;

    [Required(ErrorMessage = "Enter the subject.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "The subject must be 2–100 characters.")]
    public string Subject { get; set; } = string.Empty;

    [Required(ErrorMessage = "Enter what you will work on.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "The topic must be 2–150 characters.")]
    public string Topic { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "The description can be at most 500 characters.")]
    public string? Description { get; set; }

    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }

    [Range(2, 50, ErrorMessage = "Max participants must be between 2 and 50.")]
    public int MaxParticipants { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Choose a room.")]
    public int RoomId { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (EndTime <= StartTime)
            yield return new ValidationResult("The end time must be after the start time.", new[] { nameof(EndTime) });

        if (StartTime < DateTime.Now)
            yield return new ValidationResult("The start time cannot be in the past.", new[] { nameof(StartTime) });

        if ((EndTime - StartTime).TotalHours > 8)
            yield return new ValidationResult("A session can last at most 8 hours.", new[] { nameof(EndTime) });
    }
}

/// <summary>POST /api/sessions/{id}/messages and PUT /api/messages/{id}.</summary>
public class MessageUpsertDto
{
    [Required(ErrorMessage = "Write a message before sending.")]
    [StringLength(1000, MinimumLength = 1, ErrorMessage = "A message can be at most 1000 characters.")]
    public string Content { get; set; } = string.Empty;
}
