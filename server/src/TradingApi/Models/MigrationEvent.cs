using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Text.Json.Serialization;

namespace TradingApi.Models;

public class MigrationEvent
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("tradeId")]
    public required string TradeId { get; set; }

    [BsonElement("operation")]
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public required MigrationOperation Operation { get; set; }

    [BsonElement("timestamp")]
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    [BsonElement("status")]
    public required string Status { get; set; }

    [BsonElement("details")]
    public string? Details { get; set; }

    [BsonElement("user")]
    public string User { get; set; } = "System";

    [BsonElement("errorMessage")]
    public string? ErrorMessage { get; set; }
}

public enum MigrationOperation
{
    Exported,
    Transformed,
    Imported,
    ValidationFailed,
    RollbackCompleted
}
