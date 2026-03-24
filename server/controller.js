const db = require('./db');
const { spawn } = require("child_process");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET = "secretkey";

// 🔹 ML ANALYZER FUNCTION
function analyzeAuthenticity(data) {
  return new Promise((resolve, reject) => {
    const py = spawn("python", ["../ml/analyzer.py"]);

    let result = "";

    py.stdin.write(JSON.stringify(data));
    py.stdin.end();

    py.stdout.on("data", (data) => {
      result += data.toString();
    });

    py.stderr.on("data", (data) => {
      console.error("Python error:", data.toString());
    });

    py.on("close", () => {
      try {
        if (!result) {
  return resolve({ status: "No analysis" });
}

try {
  resolve(JSON.parse(result));
} catch (e) {
  resolve({ status: "Invalid ML output" });
}
      } catch (e) {
        reject(e);
      }
    });
  });
}

class Controller {

  // =========================
  // 🔐 AUTH METHODS
  // =========================

  async register(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      // Check if user exists
      const existingUser = await db.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const userId = await db.createUser(username, hashedPassword);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        userId
      });

    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  }

  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const user = await db.getUserByUsername(username);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ error: "Invalid password" });
      }

      const token = jwt.sign(
        { id: user.id.toString(), username: user.username },
        SECRET,
        { expiresIn: "1h" }
      );

      res.json({
        success: true,
        message: "Login successful",
        token
      });

    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  }

  // =========================
  // 🧠 SESSION METHODS (EXISTING)
  // =========================

  async saveSession(req, res) {
    try {
      const {
        content,
        startTime,
        endTime,
        totalTime,
        keystrokeCount,
        deleteCount,
        pasteCount,
        avgTypingSpeed,
        keystrokesData,
        pasteEventsData
      } = req.body;
      
      if (!content || !startTime || !endTime) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      let analysis = null;
      try {
        analysis = await analyzeAuthenticity({
          content,
          keystrokesData,
          pasteEventsData,
          avgTypingSpeed,
          totalTime
        });
      } catch (error) {
        console.error('ML analysis failed:', error);
      }
      
      const sessionId = await db.saveSession({
        content,
        startTime: new Date(startTime).getTime(),
        endTime: new Date(endTime).getTime(),
        totalTime,
        keystrokeCount,
        pasteCount,
        avgTypingSpeed,
        analysis: analysis || null
      });
      
      res.status(201).json({
        success: true,
        sessionId,
        message: 'Session saved successfully',
        analysis: analysis || null
      });

    } catch (error) {
      console.error('Error saving session:', error);
      res.status(500).json({ error: 'Failed to save session' });
    }
  }
  
  async getSessions(req, res) {
    try {
      const { limit = 50, offset = 0 } = req.query;
      const sessions = await db.getSessions(parseInt(limit), parseInt(offset));
      
      res.json({
        success: true,
        sessions
      });
    } catch (error) {
      console.error('Error fetching sessions:', error);
      res.status(500).json({ error: 'Failed to fetch sessions' });
    }
  }
  
  async getSession(req, res) {
    try {
      const { sessionId } = req.params;
      const session = await db.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }
      
      res.json({
        success: true,
        session
      });
    } catch (error) {
      console.error('Error fetching session:', error);
      res.status(500).json({ error: 'Failed to fetch session' });
    }
  }
  
  async deleteSession(req, res) {
    try {
      const { sessionId } = req.params;
      const deleted = await db.deleteSession(sessionId);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Session not found' });
      }
      
      res.json({
        success: true,
        message: 'Session deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting session:', error);
      res.status(500).json({ error: 'Failed to delete session' });
    }
  }
}

module.exports = new Controller();