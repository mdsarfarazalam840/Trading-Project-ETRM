using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace TradingApi.Models;

public class TradeMapping
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("sourceField")]
    public required string SourceField { get; set; }

    [BsonElement("targetField")]
    public required string TargetField { get; set; }

    [BsonElement("transformScript")]
    public string? TransformScript { get; set; }

    [BsonElement("description")]
    public string? Description { get; set; }

    [BsonElement("isActive")]
    public bool IsActive { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
