# SETUP_GUIDE.md

## Complete Vi-Notes Setup Guide

This guide walks you through setting up the entire Vi-Notes project locally.

## Prerequisites

- **Node.js** 16+ (with npm) - [Download](https://nodejs.org/)
- **MongoDB** - Either local install or MongoDB Atlas cloud: [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- **Google OAuth Credentials** - Get from [Google Cloud Console](https://console.cloud.google.com/)
- **Git** - For version control

## Step 1: Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 Credentials:
   - Go to Credentials
   - Create OAuth 2.0 Client ID
   - Choose "Web Application"
   - Add authorized redirect URIs:
     - `http://localhost:3000`
     - `http://localhost:5000`
   - Copy your Client ID and Client Secret

## Step 2: MongoDB Setup

### Option A: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/vi-notes`

### Option B: MongoDB Atlas (Recommended)
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with password
4. Whitelist your IP address
5. Get connection string from "Connect" button
6. Format: `mongodb+srv://username:password@cluster.mongodb.net/vi-notes?retryWrites=true&w=majority`

## Step 3: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# Fill in:
# - MONGODB_URI
# - GOOGLE_CLIENT_ID
# - GOOGLE_CLIENT_SECRET
# - JWT_SECRET (any random string)
# - PORT (default: 5000)

# Start backend server
npm run dev
```

You should see: `🚀 Server running at http://localhost:5000`

## Step 4: Frontend Setup

```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see: `VITE v... ready in ... ms` and it will open `http://localhost:3000`

## Step 5: Frontend Configuration

1. Open `src/services/api.ts`
2. Update the API base URL if needed:
   ```typescript
   new APIService('http://localhost:5000/api')
   ```

2. Update Google Client ID in `src/pages/LoginPage.tsx`:
   ```typescript
   client_id: 'YOUR_GOOGLE_CLIENT_ID',
   ```

## Step 6: Test the Application

1. Open `http://localhost:3000` in your browser
2. Click "Continue with Google"
3. Select your role (Student or Teacher)
4. Authorize the application
5. You should be redirected to the Dashboard
6. Click "New Session" to start typing
7. Try writing some text
8. Click "Finish" to see the analysis report

## Project Running Status

When everything is running:

- **Backend API**: http://localhost:5000
  - Check health: http://localhost:5000/health
  - API docs in [BACKEND_API.md](./BACKEND_API.md)

- **Frontend App**: http://localhost:3000
  - Login page with Google OAuth
  - Dashboard with session history
  - Editor for writing
  - Report page with analysis

- **Database**: MongoDB running
  - Check MongoDB Atlas dashboard or local mongo shell
  - Collections: users, sessions, reports

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: 
- Make sure MongoDB is running
- Check connection string in .env
- Verify MongoDB URI is correct

### Google OAuth Error
```
Error: Invalid Client ID
```
**Solution**:
- Verify Google Client ID is correct
- Check authorized redirect URIs include `http://localhost:3000`
- Clear browser cache and try again

### Port Already In Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**:
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
```

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**:
- Make sure backend is running
- Check CORS middleware is enabled
- Verify API URL in frontend matches backend port

### Module Not Found Errors
```
Module not found: Can't resolve 'axios'
```
**Solution**:
```bash
cd backend  # or frontend
npm install axios
```

## Development Workflow

1. **Backend Changes**: Restart `npm run dev` (auto-restart with ts-node)
2. **Frontend Changes**: Auto-reloads in browser (Vite hot reload)
3. **Type Updates**: Update types in `shared/types/index.ts`

## Building for Production

### Backend
```bash
cd backend
npm run build
npm start  # Runs compiled JavaScript
```

### Frontend
```bash
cd frontend
npm run build
# Output in dist/ folder
```

### Electron (Optional)
```bash
cd electron
npm run build
# Creates distributable packages
```

## Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/vi-notes
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
JWT_SECRET=super_secret_random_string_12345
JWT_EXPIRATION=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ELECTRON_URL=http://localhost:3001
```

## File Structure Overview

```
backend/
├── src/
│   ├── controllers/    ← Handle API requests
│   ├── models/         ← MongoDB schemas
│   ├── services/       ← Business logic
│   ├── routes/         ← API endpoints
│   ├── middleware/     ← Auth, CORS, errors
│   ├── utils/          ← Helper functions
│   ├── config/         ← Configuration
│   └── index.ts        ← Server setup
├── .env
└── package.json

frontend/
├── src/
│   ├── components/     ← Reusable components
│   ├── pages/          ← Full pages
│   ├── hooks/          ← Custom React hooks
│   ├── services/       ← API communication
│   ├── types/          ← TypeScript types
│   ├── styles/         ← CSS files
│   ├── App.tsx         ← Main app
│   └── main.tsx        ← Entry point
├── vite.config.ts
├── index.html
└── package.json

shared/
└── types/
    └── index.ts        ← Shared TypeScript types

electron/
├── src/
│   ├── main/           ← Electron main process
│   └── preload/        ← IPC preload
└── package.json
```

## Next Steps

1. ✅ Backend running on port 5000
2. ✅ Frontend running on port 3000
3. ✅ MongoDB connected
4. ✅ Google OAuth configured
5. Try creating a typing session
6. Review the analysis report
7. Explore the codebase
8. Implement additional features

## Learning Resources

- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [MongoDB](https://docs.mongodb.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API documentation in [BACKEND_API.md](./BACKEND_API.md)
3. Check browser console for errors
4. Check backend terminal for error messages

Good luck! 🚀
