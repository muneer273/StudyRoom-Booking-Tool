namespace StudyRoomBooking.Api.Infrastructure;

/// <summary>JWT settings from the "Jwt" section in appsettings.json.</summary>
public class JwtOptions
{
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;   // at least 32 characters for HMAC-SHA256
    public int ExpiresMinutes { get; set; } = 240;
}
