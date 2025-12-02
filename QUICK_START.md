# Prerequisites

Before running this project, ensure you have the following installed:

## Backend Requirements
- .NET 8.0 SDK: https://dotnet.microsoft.com/download/dotnet/8.0
- MongoDB (choose one):
  - MongoDB Atlas (Free cloud): https://www.mongodb.com/cloud/atlas
  - MongoDB Community (Local): https://www.mongodb.com/try/download/community

## Frontend Requirements
- Node.js v18+: https://nodejs.org/

# Quick Start

## 1. Setup MongoDB
- For MongoDB Atlas: Create free cluster and get connection string
- For Local MongoDB: Install and start the service

## 2. Configure Backend
```bash
cd server/src/TradingApi
```
- Edit `appsettings.json`
- Update `ConnectionStrings.MongoDb` with your MongoDB connection string

## 3. Run Backend
```bash
dotnet restore
dotnet run
```
Backend runs at: http://localhost:5000
Swagger docs: http://localhost:5000/swagger

## 4. Run Frontend
```bash
cd client
npm install
npm run dev
```
Frontend opens at: http://localhost:5173

# Usage

1. Create trades via "New Trade" button
2. View statistics and filter trades
3. Initiate migration from trade cards
4. Monitor audit trail for events

Enjoy! 🚀
