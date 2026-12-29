using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.DTOs;

/// <summary>Converts entities to DTOs and DTOs to entities. Entities are never sent to the client directly.</summary>
public static class DtoMapper
{
    public static SessionSummaryDto ToSummaryDto(this StudySession s) => new(
        s.StudySessionId, s.CourseCode, s.Subject, s.Topic, s.StartTime, s.EndTime,
        s.MaxParticipants, s.Participations.Count, s.IsFull, s.IsFinished,
        s.RoomId, s.Room?.Name ?? "Unknown room", s.Room?.Building ?? string.Empty,
        s.OrganizerId, s.Organizer?.DisplayName ?? "Unknown");

    public static SessionDetailsDto ToDetailsDto(this StudySession s, int? currentStudentId, bool isAdmin, bool canManage)
    {
        bool isParticipant = currentStudentId.HasValue && s.Participations.Any(p => p.StudentId == currentStudentId.Value);
        bool isOrganizer = currentStudentId.HasValue && s.OrganizerId == currentStudentId.Value;

        var participants = s.Participations
            .OrderBy(p => p.JoinedAt)
            .Select(p => new ParticipantDto(p.StudentId, p.Student?.DisplayName ?? "Unknown", p.JoinedAt, p.StudentId == s.OrganizerId))
            .ToList();

        var messages = s.Messages
            .OrderBy(m => m.CreatedAt)
            .Select(m => new MessageDto(m.MessageId, m.Content, m.CreatedAt, m.EditedAt,
                m.StudentId, m.Student?.DisplayName ?? "Unknown",
                CanEdit: currentStudentId == m.StudentId,
                CanDelete: isAdmin || currentStudentId == m.StudentId))
            .ToList();

        return new SessionDetailsDto(
            s.ToSummaryDto(),
            s.Description,
            participants,
            messages,
            SpotsLeft: Math.Max(0, s.MaxParticipants - s.Participations.Count),
            IsParticipant: isParticipant,
            IsOrganizer: isOrganizer,
            CanManage: canManage,
            CanJoin: currentStudentId.HasValue && !isParticipant && !s.IsFull && !s.IsFinished);
    }

    public static StudySession ToEntity(this SessionUpsertDto dto, int id = 0) => new()
    {
        StudySessionId = id,
        CourseCode = dto.CourseCode.Trim().ToUpperInvariant(),
        Subject = dto.Subject.Trim(),
        Topic = dto.Topic.Trim(),
        Description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim(),
        StartTime = dto.StartTime,
        EndTime = dto.EndTime,
        MaxParticipants = dto.MaxParticipants,
        RoomId = dto.RoomId
    };

    public static SessionQuery ToQuery(this SessionFilterDto f) => new()
    {
        Search = f.Search,
        Building = f.Building,
        RoomId = f.RoomId,
        Date = f.Date,
        OnlyAvailable = f.OnlyAvailable,
        IncludeFinished = f.IncludeFinished
    };

    public static RoomDto ToDto(this Room r) => new(
        r.RoomId, r.Name, r.Building, r.Capacity, r.HasScreen,
        r.StudySessions.Count(s => !s.IsFinished));

    public static Room ToEntity(this RoomUpsertDto dto, int id = 0) => new()
    {
        RoomId = id,
        Name = dto.Name.Trim(),
        Building = dto.Building.Trim(),
        Capacity = dto.Capacity,
        HasScreen = dto.HasScreen
    };
}
