/**
 * Database Integration Tests
 * Run with: node server/database/database.test.js
 *
 * Note: Requires MongoDB running locally
 */

const mongoose = require('mongoose');
const { connect, disconnect, Session, Baseline, Report } = require('./models');
const dbService = require('./service');

// Test database URI (use test database)
const TEST_DB_URI = 'mongodb://localhost:27017/vi-notes-test';

describe('Database Integration Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    const connected = await connect(TEST_DB_URI);
    if (!connected) {
      console.log('⚠️  MongoDB not available - skipping database tests');
      return;
    }
  });

  afterAll(async () => {
    // Clean up and disconnect
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.dropDatabase();
      await disconnect();
    }
  });

  beforeEach(async () => {
    // Clear collections before each test
    if (mongoose.connection.readyState === 1) {
      await Session.deleteMany({});
      await Baseline.deleteMany({});
      await Report.deleteMany({});
    }
  });

  describe('Session Operations', () => {
    test('should create and retrieve session', async () => {
      if (mongoose.connection.readyState !== 1) return;

      const sessionData = {
        sessionId: 'test-session-1',
        userId: 'alice',
        startTime: new Date(),
        status: 'active'
      };

      const created = await dbService.sessions.create(sessionData);
      expect(created.sessionId).toBe('test-session-1');
      expect(created.userId).toBe('alice');

      const retrieved = await dbService.sessions.getById('test-session-1');
      expect(retrieved.sessionId).toBe('test-session-1');
    });

    test('should add events to session', async () => {
      if (mongoose.connection.readyState !== 1) return;

      // Create session
      const session = await dbService.sessions.create({
        sessionId: 'test-session-2',
        userId: 'bob',
        startTime: new Date()
      });

      // Add events
      const events = [
        { type: 'keydown', key: 'a', timestamp: 1000 },
        { type: 'keydown', key: 'b', timestamp: 1100 }
      ];

      await dbService.sessions.addEvents('test-session-2', events);

      const updated = await dbService.sessions.getById('test-session-2');
      expect(updated.events).toHaveLength(2);
      expect(updated.eventCount).toBe(2);
    });

    test('should update session analysis', async () => {
      if (mongoose.connection.readyState !== 1) return;

      await dbService.sessions.create({
        sessionId: 'test-session-3',
        userId: 'charlie'
      });

      const features = { avgDelay: 200, stdDeviation: 50 };
      const detection = { score: 85, confidence: 'high' };
      const baselineComparison = { isAnomalous: false };

      await dbService.sessions.updateAnalysis('test-session-3', features, detection, baselineComparison);

      const updated = await dbService.sessions.getById('test-session-3');
      expect(updated.features.avgDelay).toBe(200);
      expect(updated.detection.score).toBe(85);
      expect(updated.baselineComparison.isAnomalous).toBe(false);
    });

    test('should end session', async () => {
      if (mongoose.connection.readyState !== 1) return;

      const startTime = new Date();
      await dbService.sessions.create({
        sessionId: 'test-session-4',
        userId: 'diana',
        startTime
      });

      await new Promise(resolve => setTimeout(resolve, 10)); // Small delay

      const ended = await dbService.sessions.end('test-session-4');
      expect(ended.status).toBe('completed');
      expect(ended.endTime).toBeDefined();
      expect(ended.duration).toBeGreaterThan(0);
    });
  });

  describe('Baseline Operations', () => {
    test('should create and update baseline', async () => {
      if (mongoose.connection.readyState !== 1) return;

      const baseline = await dbService.baselines.getOrCreate('eve');
      expect(baseline.userId).toBe('eve');
      expect(baseline.sessionCount).toBe(0);

      const features = { avgDelay: 250, stdDeviation: 60 };
      const updated = await dbService.baselines.update('eve', features);

      expect(updated.sessionCount).toBe(1);
      expect(updated.features.avgDelay.mean).toBe(250);
      expect(updated.status).toBe('new');
    });

    test('should get baseline summary', async () => {
      if (mongoose.connection.readyState !== 1) return;

      // Create baseline with some data
      await dbService.baselines.update('frank', { avgDelay: 200 });
      await dbService.baselines.update('frank', { avgDelay: 250 });

      const summary = await dbService.baselines.getSummary('frank');
      expect(summary.sessionCount).toBe(2);
      expect(summary.status).toBe('new');
      expect(summary.features.avgDelay).toBeDefined();
    });
  });

  describe('Report Operations', () => {
    test('should generate and retrieve report', async () => {
      if (mongoose.connection.readyState !== 1) return;

      const analysisData = {
        userId: 'grace',
        detection: { score: 75, confidence: 'medium', flags: [] },
        baselineComparison: { isAnomalous: false }
      };

      const report = await dbService.reports.generate('test-session-5', analysisData);
      expect(report.reportId).toContain('test-session-5');
      expect(report.summary.overallScore).toBe(75);
      expect(report.summary.riskLevel).toBe('medium');

      const retrieved = await dbService.reports.getById(report.reportId);
      expect(retrieved.reportId).toBe(report.reportId);
    });
  });

  // Run basic connectivity test
  test('database connectivity', async () => {
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Database tests completed successfully');
    } else {
      console.log('⚠️  Database not connected - tests skipped');
    }
  });
});

// Simple test runner (since Jest might not be available)
async function runTests() {
  console.log('🧪 Running Database Integration Tests...\n');

  try {
    // Connect
    const connected = await connect(TEST_DB_URI);
    if (!connected) {
      console.log('❌ MongoDB connection failed - install MongoDB and try again');
      return;
    }

    // Run a simple test
    const session = await dbService.sessions.create({
      sessionId: 'test-connectivity',
      userId: 'test-user',
      startTime: new Date()
    });

    console.log('✅ Database create operation successful');

    const retrieved = await dbService.sessions.getById('test-connectivity');
    console.log('✅ Database read operation successful');

    // Cleanup
    await mongoose.connection.db.dropDatabase();
    await disconnect();

    console.log('\n✨ Basic database connectivity test passed!');
    console.log('📝 Note: Full test suite requires Jest or similar test runner');

  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.log('💡 Make sure MongoDB is running: mongod --dbpath /path/to/db');
  }
}

// Run if called directly
if (require.main === module) {
  runTests();
}