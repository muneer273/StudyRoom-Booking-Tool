namespace StudyRoomBooking.Api.Infrastructure;

/// <summary>Short claim names used in the JWT (inbound claim mapping is turned off in Program.cs).</summary>
public static class TokenClaims
{
    public const string Subject = "sub";   // IdentityUser.Id
    public const string Email = "email";
    public const string Name = "name";     // student display name
    public const string Role = "role";
}
