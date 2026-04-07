# Vi-Notes Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env` file and update the values:
     ```
     MONGO_URI=mongodb://localhost:27017/vi-notes
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     PORT=5000
     ```

4. Start MongoDB (if using local):
   ```bash
   mongod
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

The backend will run on http://localhost:5000

## Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The frontend will run on http://localhost:3000

## Usage

1. Open http://localhost:3000 in your browser
2. Register a new account or login
3. Start a new writing session
4. Write in the text area - keystroke patterns are captured
5. Save your session and analyze authenticity
6. View your writing sessions in the dashboard

## Features Implemented

- User registration and login with JWT authentication
- Writing sessions associated with users
- Keystroke capture (timing, pauses, revisions)
- Basic authenticity analysis
- Session statistics and reports
- Responsive UI with React Router

## API Endpoints

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/auth/profile - Get user profile (protected)

### Writing Sessions
- POST /api/sessions - Create new session (protected)
- GET /api/sessions - Get user's sessions (protected)
- GET /api/sessions/:id - Get specific session (protected)
- PUT /api/sessions/:id - Update session (protected)
- DELETE /api/sessions/:id - Delete session (protected)
- POST /api/sessions/:id/analyze - Analyze session authenticity (protected)

## Database Models

### User
- email (unique, required)
- password (hashed, required)
- createdAt

### WritingSession
- user (reference to User)
- title
- content
- keystrokeData (array of keystroke events)
- sessionStats (typing speed, pauses, revisions, etc.)
- authenticityScore
- analysisResult
- timestamps

## Security Notes

- Passwords are hashed with bcrypt
- JWT tokens for authentication
- CORS configured for frontend
- Input validation with express-validator
- Environment variables for sensitive data

## Future Enhancements

- Machine learning models for better authenticity detection
- Real-time analysis
- Session sharing and collaboration
- Advanced statistical analysis
- Export functionality
- User profile management