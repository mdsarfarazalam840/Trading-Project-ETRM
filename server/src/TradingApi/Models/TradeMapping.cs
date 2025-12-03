using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace TradingApi.Models;

public class TradeMapping
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("sourceSystem")]
    public string SourceSystem { get; set; } = string.Empty;

    [BsonElement("sourceField")]
    public string SourceField { get; set; } = string.Empty;

    [BsonElement("targetSystem")]
    public string TargetSystem { get; set; } = string.Empty;

    [BsonElement("targetField")]
    public string TargetField { get; set; } = string.Empty;

    [BsonElement("transformationRule")]
    [BsonIgnoreIfDefault]
    public string TransformationRule { get; set; } = "Direct Copy";

    // For backward compatibility with old documents
    [BsonElement("transformScript")]
    [BsonIgnoreIfDefault]
    [BsonIgnoreIfNull]
    private string? TransformScript
    {
        get => null;
        set { if (!string.IsNullOrEmpty(value)) TransformationRule = value; }
    }

    [BsonElement("dataType")]
    public string DataType { get; set; } = "String";

    // For backward compatibility with old documents that had 'description'
    [BsonElement("description")]
    [BsonIgnoreIfDefault]
    [BsonIgnoreIfNull]
    private string? Description { get; set; }

    [BsonElement("isMandatory")]
    public bool IsMandatory { get; set; } = false;

    [BsonElement("isActive")]
    public bool IsActive { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
