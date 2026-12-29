using System.ComponentModel.DataAnnotations;

namespace StudyRoomBooking.Api.DTOs;

/// <summary>POST /api/auth/login</summary>
public class LoginDto
{
    [Required(ErrorMessage = "Enter your email.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Enter your password.")]
    public string Password { get; set; } = string.Empty;
}

/// <summary>POST /api/auth/register</summary>
public class RegisterDto
{
    [Required(ErrorMessage = "Enter your name.")]
    [StringLength(60, MinimumLength = 2, ErrorMessage = "The name must be 2–60 characters.")]
    public string DisplayName { get; set; } = string.Empty;

    [StringLength(100, ErrorMessage = "The study program can be at most 100 characters.")]
    public string? StudyProgram { get; set; }

    [Required(ErrorMessage = "Enter your email.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Choose a password.")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "The password must be at least 8 characters.")]
    public string Password { get; set; } = string.Empty;
}

/// <summary>The logged-in user as the client sees it.</summary>
public record UserDto(int StudentId, string Email, string DisplayName, string? StudyProgram, IEnumerable<string> Roles);

/// <summary>Returned after login or registration.</summary>
public record AuthResponseDto(string Token, DateTime ExpiresAt, UserDto User);

/// <summary>PUT /api/profile</summary>
public class ProfileUpdateDto
{
    [Required(ErrorMessage = "Enter your name.")]
    [StringLength(60, MinimumLength = 2, ErrorMessage = "The name must be 2–60 characters.")]
    public string DisplayName { get; set; } = string.Empty;

    [StringLength(100, ErrorMessage = "The study program can be at most 100 characters.")]
    public string? StudyProgram { get; set; }
}

/// <summary>GET /api/profile: the user and their sessions.</summary>
public record ProfileDto(UserDto User, IEnumerable<SessionSummaryDto> OrganizedSessions, IEnumerable<SessionSummaryDto> JoinedSessions);
