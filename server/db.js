const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'vi-notes.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    // Create tables if not exist
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT,
        startTime INTEGER,
        endTime INTEGER,
        totalTime INTEGER,
        keystrokeCount INTEGER,
        pasteCount INTEGER,
        avgTypingSpeed REAL,
        analysis TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);
    });
  }
});

class Database {
  constructor() {
    this.db = db;
  }

  connect() {
    return Promise.resolve(this.db);
  }

  // =========================
  // 🔐 USER AUTH METHODS
  // =========================

  async createUser(username, hashedPassword) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT INTO users (username, password) VALUES (?, ?)`,
        [username, hashedPassword],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  async getUserByUsername(username) {
    return new Promise((resolve, reject) => {
      this.db.get(
        `SELECT * FROM users WHERE username = ?`,
        [username],
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }

  // =========================
  // 🧠 SESSION METHODS
  // =========================

  async saveSession(sessionData) {
    return new Promise((resolve, reject) => {
      const { content, startTime, endTime, totalTime, keystrokeCount, pasteCount, avgTypingSpeed, analysis } = sessionData;
      this.db.run(
        `INSERT INTO sessions (content, startTime, endTime, totalTime, keystrokeCount, pasteCount, avgTypingSpeed, analysis) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [content, startTime, endTime, totalTime, keystrokeCount, pasteCount, avgTypingSpeed, JSON.stringify(analysis)],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  async getSessions(limit = 50, offset = 0) {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT * FROM sessions ORDER BY createdAt DESC LIMIT ? OFFSET ?`,
        [limit, offset],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows.map(row => ({
              id: row.id,
              content: row.content.substring(0, 200) + (row.content.length > 200 ? '...' : ''),
              startTime: row.startTime,
              endTime: row.endTime,
              totalTime: row.totalTime,
              keystrokeCount: row.keystrokeCount,
              pasteCount: row.pasteCount,
              avgTypingSpeed: row.avgTypingSpeed,
              analysis: JSON.parse(row.analysis || '{}'),
              createdAt: row.createdAt
            })));
          }
        }
      );
    });
  }

  async getSession(sessionId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        `SELECT * FROM sessions WHERE id = ?`,
        [sessionId],
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            if (row) {
              resolve({
                id: row.id,
                content: row.content,
                startTime: row.startTime,
                endTime: row.endTime,
                totalTime: row.totalTime,
                keystrokeCount: row.keystrokeCount,
                pasteCount: row.pasteCount,
                avgTypingSpeed: row.avgTypingSpeed,
                analysis: JSON.parse(row.analysis || '{}'),
                createdAt: row.createdAt
              });
            } else {
              resolve(null);
            }
          }
        }
      );
    });
  }
}

const database = new Database();
module.exports = database;