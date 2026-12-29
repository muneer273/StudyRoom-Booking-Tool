using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.Infrastructure;

/// <summary>A signed token and when it expires (UTC).</summary>
public record TokenResult(string Token, DateTime ExpiresAt, IReadOnlyList<string> Roles);

public interface ITokenService
{
    Task<TokenResult> CreateTokenAsync(IdentityUser user, Student student);
}

/// <summary>Creates signed JWTs containing the user id, email, display name and roles.</summary>
public class TokenService : ITokenService
{
    private readonly JwtOptions _options;
    private readonly UserManager<IdentityUser> _userManager;

    public TokenService(JwtOptions options, UserManager<IdentityUser> userManager)
    {
        _options = options;
        _userManager = userManager;
    }

    public async Task<TokenResult> CreateTokenAsync(IdentityUser user, Student student)
    {
        var roles = (await _userManager.GetRolesAsync(user)).ToList();

        var claims = new List<Claim>
        {
            new(TokenClaims.Subject, user.Id),
            new(TokenClaims.Email, user.Email ?? string.Empty),
            new(TokenClaims.Name, student.DisplayName)
        };
        claims.AddRange(roles.Select(role => new Claim(TokenClaims.Role, role)));

        var expires = DateTime.UtcNow.AddMinutes(_options.ExpiresMinutes);
        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = _options.Issuer,
            Audience = _options.Audience,
            Expires = expires,
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.Key)),
                SecurityAlgorithms.HmacSha256)
        };

        var token = new JsonWebTokenHandler().CreateToken(descriptor);
        return new TokenResult(token, expires, roles);
    }
}
