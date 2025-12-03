using Microsoft.AspNetCore.Mvc;
using TradingApi.Models;
using TradingApi.Services;

namespace TradingApi.Controllers;

[ApiController]
[Route("api/migrations")]
public class MigrationsController : ControllerBase
{
    private readonly TradeService _tradeService;
    private readonly ILogger<MigrationsController> _logger;

    public MigrationsController(TradeService tradeService, ILogger<MigrationsController> logger)
    {
        _tradeService = tradeService;
        _logger = logger;
    }

    /// <summary>
    /// Get all migration events (audit trail)
    /// </summary>
    [HttpGet("events")]
    public async Task<ActionResult<List<MigrationEvent>>> GetAllEvents()
    {
        try
        {
            var events = await _tradeService.GetAllMigrationEventsAsync();
            return Ok(events);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving migration events");
            return StatusCode(500, new { message = "Error retrieving migration events", error = ex.Message });
        }
    }

    /// <summary>
    /// Get migration events for a specific trade
    /// </summary>
    [HttpGet("events/{tradeId}")]
    public async Task<ActionResult<List<MigrationEvent>>> GetEventsByTradeId(string tradeId)
    {
        try
        {
            var events = await _tradeService.GetMigrationEventsByTradeIdAsync(tradeId);
            return Ok(events);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving events for trade {TradeId}", tradeId);
            return StatusCode(500, new { message = "Error retrieving events", error = ex.Message });
        }
    }

    /// <summary>
    /// Get all trade field mappings
    /// </summary>
    [HttpGet("mappings")]
    public async Task<ActionResult<List<TradeMapping>>> GetAllMappings()
    {
        try
        {
            var mappings = await _tradeService.GetAllMappingsAsync();
            return Ok(mappings);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving mappings");
            return StatusCode(500, new { message = "Error retrieving mappings", error = ex.Message });
        }
    }

    /// <summary>
    /// Create a new field mapping
    /// </summary>
    [HttpPost("mappings")]
    public async Task<ActionResult<TradeMapping>> CreateMapping([FromBody] TradeMapping mapping)
    {
        try
        {
            // Ensure Id is null so MongoDB can generate it
            mapping.Id = null;
            var createdMapping = await _tradeService.CreateMappingAsync(mapping);
            return CreatedAtAction(nameof(GetAllMappings), createdMapping);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating mapping");
            return StatusCode(500, new { message = "Error creating mapping", error = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing field mapping
    /// </summary>
    [HttpPut("mappings/{id}")]
    public async Task<IActionResult> UpdateMapping(string id, [FromBody] TradeMapping mapping)
    {
        try
        {
            mapping.Id = id;
            var success = await _tradeService.UpdateMappingAsync(id, mapping);
            if (!success)
            {
                return NotFound(new { message = $"Mapping with ID {id} not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating mapping {MappingId}", id);
            return StatusCode(500, new { message = "Error updating mapping", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete a field mapping
    /// </summary>
    [HttpDelete("mappings/{id}")]
    public async Task<IActionResult> DeleteMapping(string id)
    {
        try
        {
            var success = await _tradeService.DeleteMappingAsync(id);
            if (!success)
            {
                return NotFound(new { message = $"Mapping with ID {id} not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting mapping {MappingId}", id);
            return StatusCode(500, new { message = "Error deleting mapping", error = ex.Message });
        }
    }
}
