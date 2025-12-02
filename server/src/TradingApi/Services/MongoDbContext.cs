using MongoDB.Driver;
using TradingApi.Models;

namespace TradingApi.Services;

public class MongoDbContext : IMongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("MongoDb") 
            ?? throw new InvalidOperationException("MongoDB connection string not found");
        
        var mongoUrl = MongoUrl.Create(connectionString);
        var client = new MongoClient(mongoUrl);
        
        var databaseName = mongoUrl.DatabaseName ?? "TradingMigrationDB";
        _database = client.GetDatabase(databaseName);
    }

    public IMongoCollection<Trade> Trades => 
        _database.GetCollection<Trade>("Trades");

    public IMongoCollection<MigrationEvent> MigrationEvents => 
        _database.GetCollection<MigrationEvent>("MigrationEvents");

    public IMongoCollection<TradeMapping> TradeMappings => 
        _database.GetCollection<TradeMapping>("TradeMappings");
}
