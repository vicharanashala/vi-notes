# Backend Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vinotes
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Production Mode
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Notes
- `GET /api/notes` - Get all notes (requires authentication)
- `GET /api/notes/:id` - Get a specific note (requires authentication)
- `POST /api/notes` - Create a new note (requires authentication)
- `PUT /api/notes/:id` - Update a note (requires authentication)
- `DELETE /api/notes/:id` - Delete a note (requires authentication)

## Environment Variables

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment mode (development/production)
