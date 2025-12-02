# Trading Migration System

A modern full-stack web application for showcasing trade migration between ETRM (Energy Trading and Risk Management) systems. Built with .NET Core, React, and MongoDB.

## 🎯 Purpose

This project demonstrates a comprehensive trade migration platform with:
- Real-time trade data management
- Migration workflow between ETRM systems
- Complete audit trail and event tracking
- Field mapping configuration
- Modern, responsive UI with dark theme

Perfect for portfolio showcases and understanding enterprise integration patterns.

## 🏗️ Architecture

```
Trading_Pro/
├── server/              # .NET Core Web API
│   ├── src/
│   │   └── TradingApi/
│   │       ├── Controllers/    # REST API endpoints
│   │       ├── Models/         # Domain models
│   │       ├── Services/       # Business logic
│   │       └── Program.cs      # App configuration
│   └── TradingMigration.sln
│
└── client/              # React Frontend
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── pages/       # Main application pages
    │   ├── services/    # API integration
    │   └── index.css    # Design system
    └── package.json
```

## 🚀 Features

### Backend (.NET Core)
- ✅ RESTful API with Swagger documentation
- ✅ MongoDB integration for flexible data storage
- ✅ CRUD operations for trades
- ✅ Migration workflow automation
- ✅ Comprehensive audit trail
- ✅ Field mapping management
- ✅ CORS enabled for React frontend

### Frontend (React)
- ✅ Modern dark theme with glassmorphism effects
- ✅ Interactive dashboard with statistics
- ✅ Trade filtering and search
- ✅ Migration workflow visualization
- ✅ Real-time audit trail with timeline view
- ✅ Responsive design (mobile-friendly)
- ✅ Smooth animations and transitions

## 📋 Prerequisites

### Backend
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or  [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud - **FREE TIER AVAILABLE**)

### Frontend
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm (comes with Node.js)

## 🔧 Setup Instructions

### 1. MongoDB Setup

#### Option A: MongoDB Atlas (Recommended - Free)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (Free M0 tier)
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/TradingMigrationDB`)
6. MongoDB connection string -> `mongodb+srv://User:Password@ClusterName.mongodb.net/DatabaseName`

#### Option B: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/TradingMigrationDB`

### 2. Backend Setup

```bash
# Navigate to server directory
cd server/src/TradingApi

# Update appsettings.json with your MongoDB connection string
# Edit: ConnectionStrings.MongoDb

# Restore dependencies
dotnet restore

# Run the API
dotnet run
```

The API will be available at: `http://localhost:5000`
Swagger documentation: `http://localhost:5000/swagger`

### 3. Frontend Setup

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will open automatically at: `http://localhost:5173`

## 📡 API Endpoints

### Trades
- `GET /api/trades` - Get all trades (optional: ?status=Pending|Migrated|Failed)
- `GET /api/trades/{id}` - Get specific trade
- `GET /api/trades/statistics` - Get trade statistics
- `POST /api/trades` - Create new trade
- `PUT /api/trades/{id}` - Update trade
- `DELETE /api/trades/{id}` - Delete trade
- `POST /api/trades/{id}/migrate` - Initiate migration

### Migrations
- `GET /api/migrations/events` - Get all audit events
- `GET /api/migrations/events/{tradeId}` - Get events for specific trade
- `GET /api/migrations/mappings` - Get field mappings
- `POST /api/migrations/mappings` - Create field mapping
- `PUT /api/migrations/mappings/{id}` - Update mapping
- `DELETE /api/migrations/mappings/{id}` - Delete mapping

## 🎨 Design System

The application features a modern design system with:
- **Dark theme** optimized for professional use
- **Glassmorphism** effects for depth and elegance
- **Smooth animations** for enhanced UX
- **Custom color palette** with semantic status colors
- **Responsive grid system** for all screen sizes
- **Inter font family** for modern typography

## 📊 Data Models

### Trade
```csharp
{
  "tradeId": "string",
  "externalId": "string",
  "tradeType": "string",
  "commodity": "string",
  "counterparty": "string",
  "quantity": "decimal",
  "price": "decimal",
  "tradeDate": "DateTime",
  "status": "Pending|Migrated|Failed",
  "sourceSystem": "string",
  "targetSystem": "string",
  "metadata": "object"
}
```

### Migration Event
```csharp
{
  "tradeId": "string",
  "operation": "Exported|Transformed|Imported|ValidationFailed|RollbackCompleted",
  "timestamp": "DateTime",
  "status": "string",
  "details": "string",
  "user": "string",
  "errorMessage": "string (optional)"
}
```

### Trade Mapping
```csharp
{
  "sourceField": "string",
  "targetField": "string",
  "transformScript": "string (optional)",
  "description": "string",
  "isActive": "boolean"
}
```

## 🧪 Testing

### Test the Backend
1. Open Swagger UI at `http://localhost:5000/swagger`
2. Test endpoints directly from the browser
3. Create sample trades and initiate migrations

### Test the Frontend
1. Open the application at `http://localhost:5173`
2. Create a new trade using the "New Trade" button
3. View the trade in the dashboard
4. Initiate migration and observe the status change
5. Check the Audit Trail for migration events

## 🔮 Future Enhancements

- [ ] Add Docker support (Dockerfile and docker-compose.yml)
- [ ] Implement real-time updates with SignalR
- [ ] Add user authentication and authorization
- [ ] Build migration flow visualization page
- [ ] Create interactive field mapping editor
- [ ] Add data validation rules
- [ ] Implement rollback functionality
- [ ] Add export/import for mappings
- [ ] Create detailed reporting dashboard

## 🛠️ Technologies Used

### Backend
- .NET Core 8.0
- MongoDB Driver
- Swagger/OpenAPI
- ASP.NET Core Web API

### Frontend
- React 18
- Vite  (Build tool)
- Axios (HTTP client)
- Modern CSS with custom properties

## 📝 License

This project is created for portfolio and educational purposes.

## 👤 Author

Built as a portfolio project to demonstrate full-stack development skills and enterprise integration patterns.

## 🤝 Contributing

Feel free to fork this project and customize it for your own use case!

---

**Note**: This is a demonstration project. For production use, add proper authentication, error handling, input validation, and security measures.
