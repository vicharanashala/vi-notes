# Privacy & Data Protection - Vi-Notes

## Privacy-First Architecture

Vi-Notes is designed with **privacy-first principles** to protect user data and content.

---

## What Data is Collected

### ✅ Allowed: Behavioral Metadata

- **Typing timing data**: Intervals between keystrokes
- **Pause duration**: How long user pauses at specific points
- **Edit patterns**: Frequency and location of edits
- **Session metadata**: Start time, duration (in seconds only)
- **Paste event metadata**: When text is pasted, count of characters pasted (NOT the text itself)
- **Timestamps**: When events occur

### ❌ Never Collected: Private Content

- ❌ Actual character content of keystroke events
- ❌ Raw pasted text
- ❌ Clipboard content
- ❌ Document content (except session content which is user's choice to store)
- ❌ IP addresses
- ❌ Device identifiers
- ❌ Geolocation data

---

## Paste Event Storage Verification

### How Paste Events Are Recorded

When a user pastes text:

```javascript
// CORRECT: What is stored
{
  timestamp: "2024-12-20T10:30:00.000Z",
  characterCount: 150,       // Only the count, NOT the text
  position: 25               // Where in document the paste occurred
}

// INCORRECT: What is NEVER stored
{
  pastedText: "Lorem ipsum dolor sit amet...",  // ❌ NEVER
  content: "Lorem ipsum dolor sit amet...",     // ❌ NEVER
  rawData: "Lorem ipsum dolor sit amet..."      // ❌ NEVER
}
```

### Verification Steps

To verify paste events are stored without content:

```bash
# 1. Download MongoDB database
mongodump --uri="mongodb://localhost:27017/vi-notes" --out=backup/

# 2. Search for any plaintext paste content (should find nothing)
grep -r "[common pasted text]" backup/

# 3. Query MongoDB directly
mongo vi-notes
db.sessions.findOne()
# Should show pasteEvents with ONLY: timestamp, characterCount, position
# Should NOT show any text fields
```

---

## Session Content Storage

Users may choose to store writing session content. This content:

- ✅ Is stored in MongoDB
- ✅ Can be accessed only by the authenticated user who created it
- ✅ Can be deleted by the user at any time
- ✅ Is associated with the user's session record
- ❌ Is not encrypted at rest (recommended for production enhancement)

---

## Data Access & Ownership

- **Data Ownership**: Each user owns their own sessions and behavioral data
- **Access Control**: Users cannot access other users' data
- **Authentication**: JWT tokens authorized per user
- **Isolation**: Database queries filtered by `userId` field

### User Isolation Example

```javascript
// User A cannot retrieve User B's sessions
// Backend enforces this check:
if (session.userId.toString() !== req.userId) {
  return res.status(403).json({ message: 'Not authorized' })
}
```

---

## Data Retention

- **Sessions**: Stored indefinitely until deleted by user
- **Behavior Metadata**: Stored with session, deleted when session is deleted
- **Auth Sessions**: JWT tokens expire after 7 days
- **Logs**: Server logs may contain non-sensitive request data (configurable)

---

## Deletion Rights

Users can delete:
- Individual sessions (including all associated paste events)
- Their entire account (future enhancement)

---

## Security Measures

### Password Security
- ✅ Passwords hashed with bcryptjs (salted)
- ✅ Password never sent back to frontend (only JWT token)
- ✅ Passwords never logged or stored in plaintext

### Communication
- ✅ All API calls should use HTTPS in production
- ✅ JWT tokens transmitted in Authorization header
- ✅ CORS configured for specific origins

### Database
- ✅ MongoDB connection string in .env (not hardcoded)
- ✅ Database credentials not exposed in git
- ⚠️ Database not encrypted at rest (production enhancement recommended)

---

## GDPR/Privacy Compliance

### Right to Access
Users can retrieve their data via:
```bash
GET /api/sessions  # List all sessions
GET /api/sessions/:id  # Get specific session with all data
```

### Right to Deletion
Users can delete via:
```bash
DELETE /api/sessions/:id  # Delete specific session
# Future: DELETE /api/account  # Delete entire account
```

### Right to Portability
All user data is JSON-compatible and can be exported (future enhancement: export endpoint)

---

## Recommendations for Production

1. **Enable HTTPS/TLS** for all endpoints
2. **Encrypt database at rest** using MongoDB Enterprise or cloud provider
3. **Add password reset flow** with secure email verification
4. **Implement audit logging** for data access events
5. **Add rate limiting** to prevent brute force attacks
6. **Regular security audits** and penetration testing
7. **Data backups** with encryption
8. **Compliance certification** (SOC 2, ISO 27001 if applicable)

---

## Questions & Reporting

For privacy concerns or security issues, please:
1. File a GitHub issue (for non-sensitive matters)
2. Contact maintainers privately for security vulnerabilities

---

## References

- **GDPR**: https://gdpr-info.eu/
- **Privacy by Design**: https://www.privacybydesign.ca/
- **OWASP**: https://owasp.org/
