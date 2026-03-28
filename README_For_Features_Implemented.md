# ViNotes - Full Stack Notes Application

A simple, elegant notes application built with React, Node.js, TypeScript, MongoDB, and Express.

## Features

✨ **User Authentication**
- User registration with email and password
- Secure login with JWT tokens
- Password hashing with bcryptjs

📝 **Notes Management**
- Create, read, update, and delete notes
- Each user has their own private notes
- Responsive grid layout for notes display

🎨 **Modern UI**
- Clean and intuitive user interface
- Responsive design for all devices
- Beautiful gradient theme
- Modal forms for creating/editing notes

🔐 **Security**
- JWT-based authentication
- Protected API endpoints
- User-specific data access

## Tech Stack

### Frontend
- React 18.2
- TypeScript
- React Router v6
- Axios for HTTP requests
- CSS3 with responsive design

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- CORS enabled

## Project Structure

```
ViNotes Project/
├── server/                    # Backend (Node.js/Express)
│   ├── src/
│   │   ├── models/           # MongoDB models (User, Note)
│   │   ├── controllers/      # Route controllers
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Custom middleware (auth)
│   │   └── index.ts          # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── client/                    # Frontend (React)
    ├── src/
    │   ├── components/       # React components
    │   ├── pages/           # Page components
    │   ├── services/        # API services
    │   ├── styles/          # CSS files
    │   ├── App.tsx          # Main app component
    │   └── index.tsx        # React entry point
    ├── public/              # Static files
    ├── package.json
    ├── tsconfig.json
    └── README.md
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vinotes
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

4. Start the server:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend runs on `http://localhost:3000`

## Usage

1. **Register** - Create a new account with username, email, and password
2. **Login** - Sign in with your credentials
3. **Create Notes** - Click "Create Note" button to add a new note
4. **Edit Notes** - Click "Edit" button on any note card to modify it
5. **Delete Notes** - Click "Delete" button to remove a note
6. **Logout** - Click "Logout" button in the navbar to sign out

## API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Notes Endpoints

All notes endpoints require authentication header:
```
Authorization: Bearer <your_jwt_token>
```

#### Get All Notes
```
GET /api/notes
```

#### Get Single Note
```
GET /api/notes/:id
```

#### Create Note
```
POST /api/notes
Content-Type: application/json

{
  "title": "My Note Title",
  "content": "Note content goes here..."
}
```

#### Update Note
```
PUT /api/notes/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

#### Delete Note
```
DELETE /api/notes/:id
```

## Database Schema

### User Model
```typescript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  createdAt: Date,
  updatedAt: Date
}
```

### Note Model
```typescript
{
  title: String (required),
  content: String (required),
  userId: ObjectId (reference to User),
  createdAt: Date,
  updatedAt: Date
}
```

## MongoDB Setup

### Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/vinotes`

### MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string (looks like: `mongodb+srv://user:password@cluster.mongodb.net/vinotes`)
4. Update `MONGODB_URI` in `.env`

## Security Considerations

- Passwords are hashed using bcryptjs with 10 salt rounds
- JWT tokens expire after 7 days
- Protected endpoints require valid JWT token
- CORS is enabled for development
- Environment variables are used for sensitive data

## Future Enhancements

- [ ] Note sharing with other users
- [ ] Note categories/tags
- [ ] Search functionality
- [ ] Rich text editor
- [ ] Note templates
- [ ] Export notes to PDF
- [ ] Dark mode
- [ ] Password recovery
- [ ] Two-factor authentication

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or update connection string for MongoDB Atlas
- Check `MONGODB_URI` in `.env` file

### CORS Errors
- Make sure backend is running on port 5000
- Check CORS configuration in `server/src/index.ts`

### Port Already in Use
- Change PORT in `.env` (backend) or use different port in frontend

### Module Not Found Errors
- Run `npm install` in both server and client directories
- Delete `node_modules` and `package-lock.json` then reinstall

## License

MIT License - Feel free to use this project for learning purposes.

## Support

For issues and questions, please check the project structure and configuration files.
