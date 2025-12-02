using Microsoft.AspNetCore.Mvc;
using TradingApi.Models;
using TradingApi.Services;

namespace TradingApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TradesController : ControllerBase
{
    private readonly TradeService _tradeService;
    private readonly ILogger<TradesController> _logger;

    public TradesController(TradeService tradeService, ILogger<TradesController> logger)
    {
        _tradeService = tradeService;
        _logger = logger;
    }

    /// <summary>
    /// Get all trades, optionally filtered by status
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<Trade>>> GetTrades([FromQuery] TradeStatus? status = null)
    {
        try
        {
            var trades = await _tradeService.GetAllTradesAsync(status);
            return Ok(trades);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving trades");
            return StatusCode(500, new { message = "Error retrieving trades", error = ex.Message });
        }
    }

    /// <summary>
    /// Get trade statistics
    /// </summary>
    [HttpGet("statistics")]
    public async Task<ActionResult<Dictionary<string, int>>> GetStatistics()
    {
        try
        {
            var stats = await _tradeService.GetTradeStatisticsAsync();
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving statistics");
            return StatusCode(500, new { message = "Error retrieving statistics", error = ex.Message });
        }
    }

    /// <summary>
    /// Get a specific trade by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<Trade>> GetTrade(string id)
    {
        try
        {
            var trade = await _tradeService.GetTradeByIdAsync(id);
            if (trade == null)
            {
                return NotFound(new { message = $"Trade with ID {id} not found" });
            }
            return Ok(trade);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving trade {TradeId}", id);
            return StatusCode(500, new { message = "Error retrieving trade", error = ex.Message });
        }
    }

    /// <summary>
    /// Create a new trade
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<Trade>> CreateTrade([FromBody] Trade trade)
    {
        try
        {
            var createdTrade = await _tradeService.CreateTradeAsync(trade);
            return CreatedAtAction(nameof(GetTrade), new { id = createdTrade.Id }, createdTrade);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating trade");
            return StatusCode(500, new { message = "Error creating trade", error = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing trade
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTrade(string id, [FromBody] Trade trade)
    {
        try
        {
            trade.Id = id; // Ensure the ID matches
            var success = await _tradeService.UpdateTradeAsync(id, trade);
            if (!success)
            {
                return NotFound(new { message = $"Trade with ID {id} not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating trade {TradeId}", id);
            return StatusCode(500, new { message = "Error updating trade", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete a trade
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTrade(string id)
    {
        try
        {
            var success = await _tradeService.DeleteTradeAsync(id);
            if (!success)
            {
                return NotFound(new { message = $"Trade with ID {id} not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting trade {TradeId}", id);
            return StatusCode(500, new { message = "Error deleting trade", error = ex.Message });
        }
    }

    /// <summary>
    /// Initiate migration for a specific trade
    /// </summary>
    [HttpPost("{id}/migrate")]
    public async Task<IActionResult> MigrateTrade(string id, [FromBody] MigrationRequest request)
    {
        try
        {
            var success = await _tradeService.MigrateTradeAsync(id, request.TargetSystem, request.User ?? "System");
            if (!success)
            {
                return BadRequest(new { message = "Migration failed" });
            }
            return Ok(new { message = "Migration completed successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error migrating trade {TradeId}", id);
            return StatusCode(500, new { message = "Error migrating trade", error = ex.Message });
        }
    }
}

public class MigrationRequest
{
    public required string TargetSystem { get; set; }
    public string? User { get; set; }
}
