# AgroLink Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation OR MongoDB Atlas account)

## Quick Start

### 1. Install Dependencies
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. MongoDB Setup

You have two options:

#### Option A: Local MongoDB
1. Install MongoDB locally: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. The default connection string `mongodb://localhost:27017/agrolink` will be used

#### Option B: MongoDB Atlas (Cloud)
1. Your MongoDB Atlas connection string is already configured in `server/.env`
2. **IMPORTANT**: Replace `<db_password>` in the connection string with your actual database password
3. Open `server/.env` and update the `MONGODB_URI` line:
   ```
   MONGODB_URI=mongodb+srv://Agrolink_admin:YOUR_ACTUAL_PASSWORD@agrolink.gvpv8rm.mongodb.net/agrolink?retryWrites=true&w=majority&appName=Agrolink
   ```
4. Make sure your IP address is whitelisted in MongoDB Atlas Network Access settings

### 3. Environment Variables

The `server/.env` file has been created with default values. Update it if needed:

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/agrolink
JWT_SECRET=your-secret-key-change-this-in-production-min-32-characters-long
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7
FRONTEND_URL=http://localhost:3000
```

**Important**: Change `JWT_SECRET` to a secure random string in production!

### 4. Start the Application

#### Start Backend Server:
```bash
npm run server
# OR
cd server
node server.js
```

#### Start Frontend Client (in a new terminal):
```bash
npm run client
# OR
cd client
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Troubleshooting

### MongoDB Connection Issues
- If you see "Database connection not available" errors:
  1. Make sure MongoDB is running (if using local MongoDB)
  2. Check your connection string in `server/.env`
  3. If using MongoDB Atlas, ensure your IP is whitelisted
  4. Check firewall settings

### Port Already in Use
- If port 5000 is in use, change `PORT` in `server/.env`
- If port 3000 is in use, change the port in `client/package.json` scripts

### 404 Errors
- Make sure both servers are running
- Check that the frontend is calling `http://localhost:5000/api`
- Verify CORS settings in `server/server.js`

## Testing

1. Visit http://localhost:3000
2. Try registering a new user
3. Try logging in with your credentials

## Project Structure

```
├── client/          # React frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── services/
│   └── package.json
├── server/          # Node.js/Express backend
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── .env
└── package.json     # Root package.json with scripts
```

