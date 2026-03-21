# Vi-Notes - Authenticity Verification Platform

A comprehensive full-stack application that detects whether text is written by a human or AI using keystroke dynamics and statistical analysis.

## 🎯 Features

- **Google OAuth Authentication** - Secure login with role selection
- **Real-time Keystroke Tracking** - Capture keystroke timings and patterns
- **Typing Statistics** - Real-time display of typing speed, pause patterns, and edits
- **AI Detection Engine** - Statistical analysis to identify AI-generated content
- **Session Management** - Save and review multiple writing sessions
- **Detailed Reports** - Visual authenticity scores with comprehensive analysis
- **Dashboard** - View session history and trends
- **Light/Dark Mode** - User preference support

## 📋 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: MongoDB
- **Language**: TypeScript
- **Authentication**: JWT + Google OAuth

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router
- **Charts**: Chart.js / React-ChartJS-2

### Desktop (Electron)
- **Electron**: For system-level keyboard event capture
- **IPC**: Secure inter-process communication

### Shared
- **Type Definitions**: Shared TypeScript types across all parts

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB (local or cloud)
- Google OAuth credentials

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env

# Update .env with your configuration
# - MONGODB_URI
# - GOOGLE_CLIENT_ID
# - GOOGLE_CLIENT_SECRET
# - JWT_SECRET

npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

### Electron Setup

```bash
cd electron
npm install
npm run dev
```

## 📁 Project Structure

```
vi-notes/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # MongoDB schemas
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, CORS, error handling
│   │   ├── utils/           # Helper functions
│   │   ├── config/          # Configuration
│   │   └── index.ts         # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API communication
│   │   ├── types/           # TypeScript types
│   │   ├── styles/          # CSS stylesheets
│   │   ├── App.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   ├── index.html
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── electron/
│   ├── src/
│   │   ├── main/            # Electron main process
│   │   └── preload/         # Preload scripts
│   └── package.json
│
├── shared/
│   └── types/
│       └── index.ts         # Shared TypeScript types
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/google` - Google OAuth login
- `GET /api/auth/user` - Get current user
- `PUT /api/auth/role` - Update user role

### Sessions
- `POST /api/session/start` - Start new typing session
- `POST /api/session/keystroke` - Submit keystroke batch
- `POST /api/session/end` - Finish session
- `GET /api/session` - Get user's sessions
- `GET /api/session/:id` - Get specific session

### Reports
- `GET /api/reports` - Get user's reports
- `GET /api/reports/:sessionId` - Get report for session

## 🧠 AI Detection Algorithm

The system analyzes multiple factors to determine authenticity:

### Factors Analyzed
1. **Typing Speed Variance** - Standard deviation of keystroke intervals
2. **Pause Patterns** - Natural pauses before sentences and punctuation
3. **Editing Frequency** - Backspace/delete usage (low = suspicious)
4. **Paste Detection** - Large text insertions
5. **Typing Consistency** - Humans vary speed; AI is consistent

### Authenticity Score
- **80-100**: Likely human-written
- **60-80**: Probably human-written
- **40-60**: Mixed indicators
- **20-40**: Likely AI-generated
- **0-20**: Very likely AI-generated

## 🛣️ User Workflows

### Writing Session
1. User logs in with Google OAuth
2. Selects role (Student/Teacher)
3. Navigates to "New Session"
4. Starts typing in the distraction-free editor
5. System silently tracks all keystrokes
6. Word count, typing speed, and metrics update in real-time
7. User finishes and submits
8. System analyzes data and generates report

### Viewing Reports
1. User goes to Dashboard
2. Clicks on a previous session
3. Sees detailed authenticity analysis
4. Reviews metrics and flags
5. Can export report as PDF

## 🔐 Security Features

- JWT-based authentication with 7-day expiration
- Google OAuth 2.0 integration
- CORS middleware for API protection
- Input validation on all endpoints
- MongoDB indexing for performance
- Environment variable configuration

## 📊 Database Models

### User
```json
{
  "_id": "ObjectId",
  "name": "John Doe",
  "email": "john@example.com",
  "googleId": "google-id-string",
  "role": "student" | "teacher",
  "profileImage": "url",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Session
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "content": "Full text content",
  "keystrokes": [ ... ],
  "typingStats": { ... },
  "authenticityScore": 75,
  "flags": ["LOW_TYPING_VARIANCE"],
  "startTime": "2024-01-01T10:00:00Z",
  "endTime": "2024-01-01T10:30:00Z"
}
```

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas (cloud)
2. Deploy to Heroku, AWS, or Render
3. Configure environment variables
4. Scale Node.js instances as needed

### Frontend Deployment
1. Build: `npm run build`
2. Deploy to Vercel, Netlify, or AWS S3 + CloudFront
3. Update API base URL in production

### Electron Distribution
1. Build: `npm run build`
2. Use electron-builder for distribution
3. Sign and notarize for distribution

## 📈 Future Enhancements

- [ ] Live authenticity meter while typing
- [ ] Plagiarism detection API integration
- [ ] PDF report export
- [ ] Multi-language support
- [ ] Advanced analytics and trends
- [ ] Teacher dashboard for reviewing student submissions
- [ ] Integration with LMS platforms
- [ ] AI model training on keystroke patterns
- [ ] Browser extension for web-based writing

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test
```

## 📝 Environment Variables

Create `.env` file in backend directory:

```
MONGODB_URI=mongodb://localhost:27017/vi-notes
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@vi-notes.com or open an issue on GitHub.

---

**Built with ❤️ for academic integrity**

This repository currently serves as:
- A design reference
- A research and experimentation space
- A foundation for future MERN-based implementation

---

## Contributing

Contributions are welcome, especially for **feature requests and their implementation**.  
If you are interested in working on an existing feature request or proposing a new one, please open or comment on an issue to start the discussion.

---

## License

This project is licensed under the MIT License.
