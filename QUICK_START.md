# ViNotes Quick Start Guide

## 🚀 Quick Start - Get Running in 5 Minutes

### Step 1: Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

### Step 2: Configure MongoDB

**Option A: Local MongoDB**
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. In `server/.env`, use: `MONGODB_URI=mongodb://localhost:27017/vinotes`

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account and cluster
3. Get your connection string
4. In `server/.env`, paste your connection string

### Step 3: Setup Environment Variables

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vinotes
JWT_SECRET=your_super_secret_key_here_make_it_long
NODE_ENV=development
```

### Step 4: Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

✅ Backend: http://localhost:5000
✅ Frontend: http://localhost:3000

### Step 5: Use the Application

1. **Register** - Create a new account
2. **Login** - Sign in with your credentials
3. **Create Notes** - Click "Create Note" and start writing
4. **Edit/Delete** - Manage your notes as needed

---

## 📁 Project Structure

```
server/              → Backend (Node.js + Express + MongoDB)
├── src/
│   ├── models/      → Database schemas
│   ├── controllers/ → Business logic
│   ├── routes/      → API endpoints
│   ├── middleware/  → Authentication
│   └── index.ts     → Server entry point
└── .env             → Configuration

client/              → Frontend (React + TypeScript)
├── src/
│   ├── components/  → React components
│   ├── services/    → API calls
│   ├── styles/      → CSS files
│   ├── App.tsx      → Main app
│   └── index.tsx    → React entry point
└── public/          → Static files
```

---

## 🔧 Available Commands

### Backend
```bash
npm run dev      # Start development server with hot reload
npm run build    # Compile TypeScript to JavaScript
npm start        # Run compiled JavaScript
```

### Frontend
```bash
npm start        # Start development server
npm run build    # Create production build
npm test         # Run tests
```

---

## 🔐 Authentication Flow

1. **Register** → User data saved to MongoDB with hashed password
2. **Login** → Credentials verified, JWT token generated
3. **API Calls** → Token sent in Authorization header
4. **Protected Routes** → Token verified before allowing access

---

## 📝 Example API Calls

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Note (requires token)
```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "My Note",
    "content": "Note content here"
  }'
```

---

## ⚠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5000/3000 already in use | Change PORT in .env or kill process |
| MongoDB connection error | Ensure MongoDB is running or check connection string |
| CORS error | Make sure backend is running on localhost:5000 |
| Module not found | Run `npm install` in both server and client |
| Blank white page | Check browser console for errors, ensure backend is running |

---

## 🎯 Next Steps

1. ✅ Register and create an account
2. ✅ Create your first note
3. ✅ Edit and delete notes
4. ✅ Explore the codebase
5. ✅ Customize the styling
6. ✅ Add new features

---

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Manual](https://docs.mongodb.com/manual)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

## 💡 Tips

- Keep your `JWT_SECRET` safe and long
- Never commit `.env` file to git
- Use MongoDB Atlas for production
- Test APIs with Postman or curl
- Check browser console for frontend errors
- Check terminal for backend errors

Happy Note Taking! 📝✨
