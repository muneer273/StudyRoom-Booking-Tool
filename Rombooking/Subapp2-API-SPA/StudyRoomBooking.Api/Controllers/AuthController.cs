using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.DTOs;
using StudyRoomBooking.Api.Infrastructure;
using StudyRoomBooking.Api.Models;
using StudyRoomBooking.Api.Services;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>Registration and login. Both return a JWT the client sends with later requests.</summary>
[Route("api/auth")]
public class AuthController : ApiControllerBase
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly IStudentRepository _studentRepository;
    private readonly ITokenService _tokenService;
    private readonly ICurrentStudentService _currentStudent;
    private readonly ILogger<AuthController> _logger;

    public AuthController(UserManager<IdentityUser> userManager, IStudentRepository studentRepository,
        ITokenService tokenService, ICurrentStudentService currentStudent, ILogger<AuthController> logger)
    {
        _userManager = userManager;
        _studentRepository = studentRepository;
        _tokenService = tokenService;
        _currentStudent = currentStudent;
        _logger = logger;
    }

    // POST /api/auth/register
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        try
        {
            var user = new IdentityUser { UserName = dto.Email, Email = dto.Email };
            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                {
                    // Show password problems on the password field, everything else as a general error
                    var field = error.Code.StartsWith("Password") ? nameof(RegisterDto.Password)
                              : error.Code.Contains("Email") || error.Code.Contains("UserName") ? nameof(RegisterDto.Email)
                              : string.Empty;
                    ModelState.AddModelError(field, error.Description);
                }
                _logger.LogWarning("[AuthController] Registration rejected for {Email}", dto.Email);
                return ValidationProblem(ModelState);
            }

            await _userManager.AddToRoleAsync(user, Roles.Student);

            var student = new Student
            {
                UserId = user.Id,
                DisplayName = dto.DisplayName.Trim(),
                StudyProgram = string.IsNullOrWhiteSpace(dto.StudyProgram) ? null : dto.StudyProgram.Trim()
            };
            if (!await _studentRepository.Create(student))
            {
                await _userManager.DeleteAsync(user); // never leave a login without a profile
                return Problem(detail: "The account could not be created. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);
            }

            _logger.LogInformation("[AuthController] Registered new student {Email}", dto.Email);
            return Ok(await CreateAuthResponseAsync(user, student));
        }
        catch (Exception e)
        {
            _logger.LogError(e, "[AuthController] Registration failed for {Email}", dto.Email);
            return Problem(detail: "The account could not be created. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    // POST /api/auth/login
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        try
        {
            var user = await _userManager.FindByEmailAsync(dto.Email);
            if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            {
                _logger.LogWarning("[AuthController] Failed login for {Email}", dto.Email);
                return Problem(detail: "Wrong email or password.", statusCode: StatusCodes.Status401Unauthorized);
            }

            var student = await _studentRepository.GetByUserId(user.Id);
            if (student == null)
            {
                _logger.LogError("[AuthController] User {Email} has no student profile", dto.Email);
                return Problem(detail: "Your account is missing a profile. Contact the administrator.", statusCode: StatusCodes.Status500InternalServerError);
            }

            _logger.LogInformation("[AuthController] {Email} logged in", dto.Email);
            return Ok(await CreateAuthResponseAsync(user, student));
        }
        catch (Exception e)
        {
            _logger.LogError(e, "[AuthController] Login failed for {Email}", dto.Email);
            return Problem(detail: "Login is not available right now. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    // GET /api/auth/me – lets the client check that a stored token is still valid
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var student = await _currentStudent.GetCurrentStudentAsync();
        if (student == null)
            return Unauthorized();

        return Ok(new UserDto(student.StudentId, CurrentEmail, student.DisplayName, student.StudyProgram, CurrentRoles));
    }

    private async Task<AuthResponseDto> CreateAuthResponseAsync(IdentityUser user, Student student)
    {
        var token = await _tokenService.CreateTokenAsync(user, student);
        var userDto = new UserDto(student.StudentId, user.Email ?? string.Empty, student.DisplayName, student.StudyProgram, token.Roles);
        return new AuthResponseDto(token.Token, token.ExpiresAt, userDto);
    }
}
