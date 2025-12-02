using MongoDB.Driver;
using TradingApi.Models;

namespace TradingApi.Services;

public interface IMongoDbContext
{
    IMongoCollection<Trade> Trades { get; }
    IMongoCollection<MigrationEvent> MigrationEvents { get; }
    IMongoCollection<TradeMapping> TradeMappings { get; }
}
