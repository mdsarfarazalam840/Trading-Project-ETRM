using MongoDB.Driver;
using TradingApi.Models;

namespace TradingApi.Services;

public class TradeService
{
    private readonly IMongoDbContext _context;

    public TradeService(IMongoDbContext context)
    {
        _context = context;
    }

    // Trade CRUD Operations
    public async Task<List<Trade>> GetAllTradesAsync(TradeStatus? status = null)
    {
        var filter = status.HasValue 
            ? Builders<Trade>.Filter.Eq(t => t.Status, status.Value)
            : Builders<Trade>.Filter.Empty;

        return await _context.Trades
            .Find(filter)
            .SortByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<Trade?> GetTradeByIdAsync(string id)
    {
        return await _context.Trades
            .Find(t => t.Id == id)
            .FirstOrDefaultAsync();
    }

    public async Task<Trade?> GetTradeByTradeIdAsync(string tradeId)
    {
        return await _context.Trades
            .Find(t => t.TradeId == tradeId)
            .FirstOrDefaultAsync();
    }

    public async Task<Trade> CreateTradeAsync(Trade trade)
    {
        trade.CreatedAt = DateTime.UtcNow;
        trade.UpdatedAt = DateTime.UtcNow;
        await _context.Trades.InsertOneAsync(trade);
        return trade;
    }

    public async Task<bool> UpdateTradeAsync(string id, Trade trade)
    {
        trade.UpdatedAt = DateTime.UtcNow;
        var result = await _context.Trades
            .ReplaceOneAsync(t => t.Id == id, trade);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteTradeAsync(string id)
    {
        var result = await _context.Trades.DeleteOneAsync(t => t.Id == id);
        return result.DeletedCount > 0;
    }

    // Migration Operations
    public async Task<bool> MigrateTradeAsync(string id, string targetSystem, string user = "System")
    {
        var trade = await GetTradeByIdAsync(id);
        if (trade == null) return false;

        try
        {
            // Step 1: Export
            await CreateMigrationEventAsync(new MigrationEvent
            {
                TradeId = trade.TradeId,
                Operation = MigrationOperation.Exported,
                Status = "Success",
                Details = $"Trade exported from {trade.SourceSystem}",
                User = user
            });

            // Step 2: Transform
            await CreateMigrationEventAsync(new MigrationEvent
            {
                TradeId = trade.TradeId,
                Operation = MigrationOperation.Transformed,
                Status = "Success",
                Details = "Trade data transformed according to field mappings",
                User = user
            });

            // Step 3: Import
            await CreateMigrationEventAsync(new MigrationEvent
            {
                TradeId = trade.TradeId,
                Operation = MigrationOperation.Imported,
                Status = "Success",
                Details = $"Trade imported to {targetSystem}",
                User = user
            });

            // Update trade status
            trade.Status = TradeStatus.Migrated;
            trade.TargetSystem = targetSystem;
            await UpdateTradeAsync(id, trade);

            return true;
        }
        catch (Exception ex)
        {
            // Log failure
            await CreateMigrationEventAsync(new MigrationEvent
            {
                TradeId = trade.TradeId,
                Operation = MigrationOperation.ValidationFailed,
                Status = "Failed",
                Details = "Migration failed",
                ErrorMessage = ex.Message,
                User = user
            });

            trade.Status = TradeStatus.Failed;
            await UpdateTradeAsync(id, trade);

            return false;
        }
    }

    // Migration Event Operations
    public async Task<List<MigrationEvent>> GetAllMigrationEventsAsync()
    {
        return await _context.MigrationEvents
            .Find(Builders<MigrationEvent>.Filter.Empty)
            .SortByDescending(e => e.Timestamp)
            .ToListAsync();
    }

    public async Task<List<MigrationEvent>> GetMigrationEventsByTradeIdAsync(string tradeId)
    {
        return await _context.MigrationEvents
            .Find(e => e.TradeId == tradeId)
            .SortBy(e => e.Timestamp)
            .ToListAsync();
    }

    public async Task<MigrationEvent> CreateMigrationEventAsync(MigrationEvent migrationEvent)
    {
        migrationEvent.Timestamp = DateTime.UtcNow;
        await _context.MigrationEvents.InsertOneAsync(migrationEvent);
        return migrationEvent;
    }

    // Trade Mapping Operations
    public async Task<List<TradeMapping>> GetAllMappingsAsync()
    {
        return await _context.TradeMappings
            .Find(m => m.IsActive)
            .SortBy(m => m.SourceField)
            .ToListAsync();
    }

    public async Task<TradeMapping> CreateMappingAsync(TradeMapping mapping)
    {
        mapping.CreatedAt = DateTime.UtcNow;
        await _context.TradeMappings.InsertOneAsync(mapping);
        return mapping;
    }

    public async Task<bool> UpdateMappingAsync(string id, TradeMapping mapping)
    {
        var result = await _context.TradeMappings
            .ReplaceOneAsync(m => m.Id == id, mapping);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteMappingAsync(string id)
    {
        var result = await _context.TradeMappings.DeleteOneAsync(m => m.Id == id);
        return result.DeletedCount > 0;
    }

    // Statistics
    public async Task<Dictionary<string, int>> GetTradeStatisticsAsync()
    {
        var allTrades = await GetAllTradesAsync();
        return new Dictionary<string, int>
        {
            ["total"] = allTrades.Count,
            ["pending"] = allTrades.Count(t => t.Status == TradeStatus.Pending),
            ["migrated"] = allTrades.Count(t => t.Status == TradeStatus.Migrated),
            ["failed"] = allTrades.Count(t => t.Status == TradeStatus.Failed)
        };
    }
}
