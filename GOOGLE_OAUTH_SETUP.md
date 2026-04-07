# Google OAuth Setup Guide for Vi-Notes

This guide provides step-by-step instructions to implement and configure Google Authentication (OAuth 2.0) in your Vi-Notes MERN application.

## Table of Contents
1. [Google Cloud Console Setup](#google-cloud-console-setup)
2. [Backend Configuration](#backend-configuration)
3. [Frontend Configuration](#frontend-configuration)
4. [Installation & Testing](#installation--testing)
5. [Troubleshooting](#troubleshooting)

---

## Google Cloud Console Setup

Follow these steps to create Google OAuth credentials:

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click **"NEW PROJECT"**
4. Enter project name: `Vi-Notes` (or your preferred name)
5. Click **CREATE**
6. Wait for the project to be created (this may take a few seconds)

### Step 2: Enable Google+ API

1. In the Google Cloud Console, search for **"Google+ API"** in the search bar
2. Click on **"Google+ API"** from the results
3. Click **ENABLE**
4. Wait for it to enable (usually takes a few seconds)

### Step 3: Create OAuth 2.0 Credentials

1. Go to the **APIs & Services** section from the left sidebar
2. Click on **Credentials**
3. Click **+ CREATE CREDENTIALS**
4. Select **OAuth client ID**
5. If prompted to create a consent screen first:
   - Click **CREATE CONSENT SCREEN**
   - Select **External** user type
   - Click **CREATE**
   - Fill in the OAuth consent screen form:
     - **App name**: Vi-Notes
     - **User support email**: your-email@example.com
     - **Developer contact**: your-email@example.com
   - Click **SAVE AND CONTINUE**
   - You can skip adding scopes for now, click **SAVE AND CONTINUE**
   - Add test users if needed, click **SAVE AND CONTINUE**

6. Back to Credentials, click **+ CREATE CREDENTIALS** → **OAuth client ID** again
7. Choose **Web application**
8. Enter name: `Vi-Notes Web Client` (or your preferred name)

### Step 4: Configure Authorized Origins and Redirect URIs

In the OAuth client creation form, add:

**Authorized JavaScript origins:**
- `http://localhost:3000` (development frontend)
- `http://localhost:5000` (development backend)

**Authorized redirect URIs:**
- `http://localhost:5000/api/auth/google/callback` (backend callback)
- `http://localhost:3000` (frontend)

### Step 5: Save Credentials

1. Click **CREATE**
2. A modal will appear with your credentials
3. Copy the **Client ID** and **Client Secret**
4. Store these securely (you'll need them in the next sections)

---

## Backend Configuration

### Step 1: Install Dependencies

Navigate to your backend folder and run:

```bash
cd backend
npm install
```

This will install:
- `passport` - Authentication middleware
- `passport-google-oauth20` - Google OAuth strategy
- `express-session` - Session management
- `google-auth-library` - Google token verification

### Step 2: Update Environment Variables

Update the `backend/.env` file with your Google credentials:

```env
MONGO_URI=your_existing_mongo_uri
JWT_SECRET=your_existing_jwt_secret
PORT=5000
NODE_ENV=development
SESSION_SECRET=your-session-secret-key-change-in-production

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

**⚠️ Important:** 
- Replace `your_google_client_id_here` with the Client ID from Step 5 above
- Replace `your_google_client_secret_here` with the Client Secret
- Never commit `.env` to version control

### Step 3: Verify Backend Files

Ensure all these files exist in your backend:

- `src/config/passport.js` - Passport Google strategy configuration
- `src/controllers/googleAuthController.js` - OAuth callback handlers
- `src/controllers/authController.js` - Updated with `googleLogin` function
- `src/routes/googleAuth.js` - Google OAuth routes
- `src/routes/auth.js` - Updated to include Google routes
- `src/models/User.js` - Updated with OAuth fields
- `src/server.js` - Updated with session & passport middleware

### Step 4: Test Backend Setup

Start the backend server:

```bash
npm run dev
```

You should see:
```
Server running on port 5000
```

---

## Frontend Configuration

### Step 1: Install Dependencies

Navigate to your frontend folder and run:

```bash
cd frontend
npm install
```

This will install:
- `@react-oauth/google` - React Google OAuth component

### Step 2: Configure Environment Variables

Update `frontend/.env`:

```env
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here
REACT_APP_BACKEND_URL=http://localhost:5000
```

**⚠️ Important:**
- Replace `your_google_client_id_here` with the same Client ID from Google Cloud Console
- Use the exact same Client ID as the backend

### Step 3: Verify Frontend Files

Ensure all these files exist:

- `src/components/GoogleLoginButton.jsx` - Google login button component
- `src/pages/Login.js` - Updated with Google login integration
- `src/index.js` - Updated with GoogleOAuthProvider wrapper
- `.env` - Environment variables file

### Step 4: Test Frontend Setup

Start the frontend server:

```bash
npm start
```

You should see:
```
Compiled successfully!
You can now view vi-notes-frontend in the browser.
```

---

## Installation & Testing

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Step 3: Start Backend Server

```bash
cd backend
npm run dev
```

Expected output:
```
Server running on port 5000
```

### Step 4: Start Frontend Server (in a new terminal)

```bash
cd frontend
npm start
```

The browser should open to `http://localhost:3000`

### Step 5: Test Google Login

1. Navigate to the Login page
2. You should see a "Sign in with Google" button below the email/password form
3. Click the Google button
4. You'll be prompted to sign in with your Google account
5. After successful authentication, you should be redirected to the dashboard
6. Check that your user profile is displayed with your Google profile info

### Step 6: Verify Database

Check your MongoDB to confirm:
- A new user was created with your Google email
- The user has `googleId` and `provider: 'google'` fields
- Your profile image was saved (if applicable)

---

## Production Deployment

When deploying to production, follow these steps:

### Update Google Cloud Console

1. Go back to Google Cloud Console
2. Go to **APIs & Services** → **Credentials**
3. Edit your OAuth client
4. Add your production URLs:
   - **Authorized JavaScript origins**: `https://yourdomain.com`
   - **Authorized redirect URIs**: `https://yourdomain.com/api/auth/google/callback`

### Update Environment Variables

Create `.env` for production:

```env
MONGO_URI=your_production_mongo_uri
JWT_SECRET=your_strong_production_secret
PORT=5000
NODE_ENV=production
SESSION_SECRET=your_strong_production_session_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
```

**Frontend:**
```env
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
REACT_APP_BACKEND_URL=https://yourdomain.com
```

### HTTPS Requirement

- Ensure your backend is served over HTTPS
- Set `cookie.secure = true` in session configuration (already done in production mode)

---

## Troubleshooting

### Issue: "OAuth client ID not found" or "Cannot read property 'value' of undefined"

**Solution:**
- Verify `REACT_APP_GOOGLE_CLIENT_ID` is set correctly in `frontend/.env`
- Ensure the Client ID matches exactly (no extra spaces)
- Restart the frontend server after changing `.env`

### Issue: "Google authentication failed" on login

**Solution:**
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend/.env`
- Check that `GOOGLE_CALLBACK_URL` matches the redirect URI in Google Cloud Console
- Ensure `NODE_ENV` is set correctly

### Issue: "CORS error" or "Failed to fetch from backend"

**Solution:**
- Verify CORS is enabled in `backend/src/server.js`
- Check that `origin: 'http://localhost:3000'` is set
- Ensure the backend is running on port 5000

### Issue: User not created in database

**Solution:**
- Check MongoDB connection string in `.env`
- Verify MongoDB is running
- Check backend logs for errors
- Ensure User model has `googleId` and `provider` fields

### Issue: "Session ID is malformed" error

**Solution:**
- Ensure `express-session` is installed: `npm install express-session`
- Set `SESSION_SECRET` in `.env`
- Restart the backend server

### Issue: Google button not displaying

**Solution:**
- Verify `@react-oauth/google` is installed: `npm install @react-oauth/google`
- Check that `GoogleOAuthProvider` wraps the App in `src/index.js`
- Check browser console for errors
- Verify `REACT_APP_GOOGLE_CLIENT_ID` in `.env`

### Issue: Login works but redirects to login page

**Solution:**
- Check browser DevTools → Network tab for failed API calls
- Verify the `token` is being saved to localStorage
- Check that `/api/auth/profile` endpoint works
- Ensure JWT middleware is correctly implemented

---

## API Endpoints

### Google OAuth Endpoints

**Frontend sends token to backend:**
```
POST /api/auth/google
Content-Type: application/json

{
  "token": "google_id_token_from_frontend"
}

Response:
{
  "message": "Google login successful",
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "displayName": "User Name",
    "profileImage": "image_url",
    "provider": "google"
  }
}
```

**Passport Server-Side OAuth (optional):**
```
GET /api/auth/google
- Redirects to Google consent screen

GET /api/auth/google/callback
- Google redirects here after approval
- Returns JWT token and user info
```

---

## Architecture Overview

```
User Login Flow:
1. User clicks "Sign in with Google" button
2. Frontend opens Google consent screen
3. User authorizes the app
4. Google returns ID token to frontend
5. Frontend sends ID token to backend POST /api/auth/google
6. Backend verifies token using google-auth-library
7. Backend checks/creates user in MongoDB
8. Backend generates JWT token
9. Backend returns JWT token to frontend
10. Frontend saves JWT in localStorage
11. Frontend redirects to dashboard
12. All subsequent requests use JWT bearer token
```

---

## Security Best Practices

1. **Never commit `.env` files** - Add to `.gitignore`
2. **Use strong SESSION_SECRET** - Use a cryptographically secure random string
3. **Set `secure: true` for cookies** - Already set for production
4. **Validate all tokens** - Backend verifies Google tokens before creating sessions
5. **Use HTTPS** - Required for production
6. **Rotate credentials regularly** - In production, rotate Client Secret periodically
7. **Limit API scopes** - Currently only requesting `profile` and `email` scope

---

## Next Steps

After successful setup:

1. Test all authentication flows (email/password + Google)
2. Verify user data is correctly saved in MongoDB
3. Test logout functionality
4. Implement error tracking and logging
5. Add rate limiting to auth endpoints
6. Consider implementing refresh tokens
7. Add multi-factor authentication (optional)
8. Deploy to staging environment for further testing

---

## Support & Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js Documentation](http://www.passportjs.org/)
- [React Google OAuth Library](https://www.npmjs.com/package/@react-oauth/google)
- [Express Session Documentation](https://www.npmjs.com/package/express-session)

---

**Last Updated:** April 6, 2026
