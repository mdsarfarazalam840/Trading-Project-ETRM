using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Text.Json.Serialization;

namespace TradingApi.Models;

public class Trade
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("tradeId")]
    public required string TradeId { get; set; }

    [BsonElement("externalId")]
    public string? ExternalId { get; set; }

    [BsonElement("tradeType")]
    public required string TradeType { get; set; }

    [BsonElement("commodity")]
    public required string Commodity { get; set; }

    [BsonElement("counterparty")]
    public required string Counterparty { get; set; }

    [BsonElement("quantity")]
    public decimal Quantity { get; set; }

    [BsonElement("price")]
    public decimal Price { get; set; }

    [BsonElement("tradeDate")]
    public DateTime TradeDate { get; set; }

    [BsonElement("status")]
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public TradeStatus Status { get; set; } = TradeStatus.Pending;

    [BsonElement("sourceSystem")]
    public required string SourceSystem { get; set; }

    [BsonElement("targetSystem")]
    public string? TargetSystem { get; set; }

    [BsonElement("metadata")]
    public Dictionary<string, object>? Metadata { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public enum TradeStatus
{
    Pending,
    Migrated,
    Failed
}
