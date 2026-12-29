using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyRoomBooking.Api.DAL;
using StudyRoomBooking.Api.DTOs;
using StudyRoomBooking.Api.Models;

namespace StudyRoomBooking.Api.Controllers;

/// <summary>Rooms: everyone can read; only admins can create, update and delete.</summary>
[Route("api/rooms")]
public class RoomsController : ApiControllerBase
{
    private readonly IRoomRepository _roomRepository;
    private readonly ILogger<RoomsController> _logger;

    public RoomsController(IRoomRepository roomRepository, ILogger<RoomsController> logger)
    {
        _roomRepository = roomRepository;
        _logger = logger;
    }

    // GET /api/rooms
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var rooms = await _roomRepository.GetAll();
        if (rooms == null)
        {
            _logger.LogError("[RoomsController] Room list could not be loaded");
            return Problem(detail: "The rooms could not be loaded.", statusCode: StatusCodes.Status500InternalServerError);
        }
        return Ok(rooms.Select(r => r.ToDto()));
    }

    // GET /api/rooms/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var room = await _roomRepository.GetById(id);
        if (room == null)
        {
            _logger.LogWarning("[RoomsController] Room {RoomId} not found", id);
            return Problem(detail: "The room does not exist.", statusCode: StatusCodes.Status404NotFound);
        }

        var upcoming = room.StudySessions
            .Where(s => !s.IsFinished)
            .OrderBy(s => s.StartTime)
            .Select(s =>
            {
                s.Room = room; // the summary shows the room name
                return s.ToSummaryDto();
            })
            .ToList();

        return Ok(new RoomDetailsDto(room.ToDto(), upcoming));
    }

    // POST /api/rooms
    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Create(RoomUpsertDto dto)
    {
        var room = dto.ToEntity();
        if (!await _roomRepository.Create(room))
            return Problem(detail: "The room could not be saved. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);

        return CreatedAtAction(nameof(GetById), new { id = room.RoomId }, room.ToDto());
    }

    // PUT /api/rooms/5
    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Update(int id, RoomUpsertDto dto)
    {
        var existing = await _roomRepository.GetById(id);
        if (existing == null)
            return Problem(detail: "The room does not exist.", statusCode: StatusCodes.Status404NotFound);

        // Domain rule: capacity cannot drop below what upcoming sessions in the room already allow
        var largestUpcoming = existing.StudySessions
            .Where(s => !s.IsFinished)
            .Select(s => s.MaxParticipants)
            .DefaultIfEmpty(0)
            .Max();
        if (dto.Capacity < largestUpcoming)
        {
            ModelState.AddModelError(nameof(RoomUpsertDto.Capacity),
                $"An upcoming session in this room allows {largestUpcoming} people. Capacity cannot be lower.");
            _logger.LogWarning("[RoomsController] Capacity for room {RoomId} rejected", id);
            return ValidationProblem(ModelState);
        }

        var room = dto.ToEntity(id);
        if (!await _roomRepository.Update(room))
            return Problem(detail: "The changes could not be saved. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);

        room.StudySessions = existing.StudySessions; // keep the booking count in the response
        return Ok(room.ToDto());
    }

    // DELETE /api/rooms/5
    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id)
    {
        var room = await _roomRepository.GetById(id);
        if (room == null)
            return Problem(detail: "The room does not exist.", statusCode: StatusCodes.Status404NotFound);

        if (room.StudySessions.Count > 0)
        {
            _logger.LogWarning("[RoomsController] Delete of room {RoomId} rejected: has bookings", id);
            return Problem(detail: $"{room.Name} has bookings and cannot be deleted. Delete its sessions first.",
                statusCode: StatusCodes.Status409Conflict);
        }

        if (!await _roomRepository.Delete(id))
            return Problem(detail: "The room could not be deleted. Try again in a moment.", statusCode: StatusCodes.Status500InternalServerError);

        return NoContent();
    }
}
