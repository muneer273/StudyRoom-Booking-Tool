using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.Infrastructure;
using StudyRoomBooking.Api.Services;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>Shared helpers: turns ServiceResult outcomes into HTTP responses with ProblemDetails bodies.</summary>
[ApiController]
public abstract class ApiControllerBase : ControllerBase
{
    /// <summary>Maps a failed ServiceResult to 400 (with field errors), 403, 404 or 500.</summary>
    protected IActionResult FailureResponse(ServiceResult result)
    {
        switch (result.Status)
        {
            case ServiceStatus.NotFound:
                return Problem(detail: result.FirstError, statusCode: StatusCodes.Status404NotFound);
            case ServiceStatus.Forbidden:
                return Problem(detail: result.FirstError, statusCode: StatusCodes.Status403Forbidden);
            case ServiceStatus.Invalid:
                foreach (var error in result.Errors)
                    ModelState.AddModelError(error.Field, error.Message);
                return ValidationProblem(detail: result.FirstError, modelStateDictionary: ModelState);
            default:
                return Problem(detail: result.FirstError, statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    /// <summary>The email and roles from the JWT of the current request.</summary>
    protected string CurrentEmail => User.FindFirst(TokenClaims.Email)?.Value ?? string.Empty;
    protected IEnumerable<string> CurrentRoles => User.FindAll(TokenClaims.Role).Select(c => c.Value).ToList();
}
