using System.ComponentModel.DataAnnotations;

namespace StudyRoomBooking.Api.DTOs;

/// <summary>A room in lists.</summary>
public record RoomDto(int RoomId, string Name, string Building, int Capacity, bool HasScreen, int UpcomingBookings);

/// <summary>A room with its upcoming sessions.</summary>
public record RoomDetailsDto(RoomDto Room, IEnumerable<SessionSummaryDto> UpcomingSessions);

/// <summary>POST /api/rooms and PUT /api/rooms/{id} (admin).</summary>
public class RoomUpsertDto
{
    [Required(ErrorMessage = "Enter the room name.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "The name must be 2–50 characters.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Enter the building.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "The building must be 2–100 characters.")]
    public string Building { get; set; } = string.Empty;

    [Range(1, 50, ErrorMessage = "Capacity must be between 1 and 50.")]
    public int Capacity { get; set; }

    public bool HasScreen { get; set; }
}
