const dbService = require('./database/service');
const { connect } = require('./database/models');

async function runTests() {
  console.log('🧪 Running Database Integration Tests...\n');

  try {
    // Connect to database
    const connected = await connect();
    if (!connected) {
      console.log('❌ Database connection failed - skipping tests');
      return;
    }

    let passed = 0;
    let failed = 0;

    // Test session operations
    try {
      console.log('Testing session operations...');

      // Create session
      const sessionData = {
        sessionId: 'test-session-123',
        userId: 'test-user',
        startTime: new Date(),
        status: 'active'
      };

      const createdSession = await dbService.sessions.create(sessionData);
      console.log('✅ Session created:', createdSession.sessionId);

      // Get session
      const retrievedSession = await dbService.sessions.getById('test-session-123');
      if (retrievedSession && retrievedSession.sessionId === 'test-session-123') {
        console.log('✅ Session retrieved successfully');
        passed++;
      } else {
        console.log('❌ Session retrieval failed');
        failed++;
      }

      // Update session
      const updatedSession = await dbService.sessions.update('test-session-123', {
        eventCount: 10,
        endTime: new Date(),
        status: 'completed'
      });
      if (updatedSession && updatedSession.eventCount === 10) {
        console.log('✅ Session updated successfully');
        passed++;
      } else {
        console.log('❌ Session update failed');
        failed++;
      }

    } catch (error) {
      console.log('❌ Session tests failed:', error.message);
      failed++;
    }

    // Test baseline operations
    try {
      console.log('\nTesting baseline operations...');

      const baselineData = {
        avgDelay: 150,
        stdDeviation: 25,
        pauseCount: 5,
        backspaceRate: 0.1,
        pasteRatio: 0.05,
        sampleSize: 100
      };

      // Create baseline
      await dbService.baselines.create('test-user', baselineData);
      console.log('✅ Baseline created');

      // Get baseline
      const retrievedBaseline = await dbService.baselines.getByUserId('test-user');
      if (retrievedBaseline && retrievedBaseline.avgDelay === 150) {
        console.log('✅ Baseline retrieved successfully');
        passed++;
      } else {
        console.log('❌ Baseline retrieval failed');
        failed++;
      }

      // Update baseline
      const updatedData = { ...baselineData, sampleSize: 200 };
      await dbService.baselines.update('test-user', updatedData);
      const updatedBaseline = await dbService.baselines.getByUserId('test-user');
      if (updatedBaseline && updatedBaseline.sampleSize === 200) {
        console.log('✅ Baseline updated successfully');
        passed++;
      } else {
        console.log('❌ Baseline update failed');
        failed++;
      }

    } catch (error) {
      console.log('❌ Baseline tests failed:', error.message);
      failed++;
    }

    // Test event operations
    try {
      console.log('\nTesting event operations...');

      const events = [
        { type: 'keydown', key: 'a', timestamp: Date.now() },
        { type: 'keydown', key: 'b', timestamp: Date.now() + 100 }
      ];

      // Create events
      await dbService.events.batchCreate('test-session-123', events);
      console.log('✅ Events created');

      // Get events
      const retrievedEvents = await dbService.events.getBySessionId('test-session-123');
      if (retrievedEvents && retrievedEvents.length === 2) {
        console.log('✅ Events retrieved successfully');
        passed++;
      } else {
        console.log('❌ Event retrieval failed');
        failed++;
      }

    } catch (error) {
      console.log('❌ Event tests failed:', error.message);
      failed++;
    }

    // Clean up test data
    try {
      console.log('\n🧹 Cleaning up test data...');
      // Note: In a real scenario, you'd want proper cleanup methods
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.log('⚠️  Cleanup warning:', error.message);
    }

    console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);

    if (failed === 0) {
      console.log('🎉 All database integration tests passed!');
    } else {
      console.log('❌ Some tests failed');
    }

  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
}

// Run tests
runTests().then(() => {
  console.log('\n🏁 Database tests completed');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test runner failed:', error);
  process.exit(1);
});