const http = require('http');

// Comprehensive API Integration Test
async function testAPI() {
  console.log('🧪 Comprehensive Vi-Notes API Integration Test\n');

  let sessionId = null;
  let testPassed = 0;
  let testFailed = 0;

  try {
    // Test 1: Session Start
    console.log('1️⃣ Testing /session/start...');
    const startResponse = await makeRequest('/session/start', 'POST', { userId: 'alice' });
    const startData = JSON.parse(startResponse);
    if (startData.status === 'ok' && startData.sessionId && startData.baseline) {
      sessionId = startData.sessionId;
      console.log('✅ Session started:', sessionId);
      testPassed++;
    } else {
      console.log('❌ Session start failed');
      testFailed++;
    }

    // Test 2: Event Batch Processing
    console.log('\n2️⃣ Testing /events/batch...');
    const events = [
      { type: 'keydown', key: 'H', timestamp: Date.now(), sessionId },
      { type: 'keydown', key: 'e', timestamp: Date.now() + 150, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 300, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 450, sessionId },
      { type: 'keydown', key: 'o', timestamp: Date.now() + 600, sessionId },
      { type: 'keydown', key: 'Backspace', timestamp: Date.now() + 800, sessionId },
      { type: 'keydown', key: ' ', timestamp: Date.now() + 1000, sessionId },
      { type: 'keydown', key: 'W', timestamp: Date.now() + 1200, sessionId },
      { type: 'keydown', key: 'o', timestamp: Date.now() + 1350, sessionId },
      { type: 'keydown', key: 'r', timestamp: Date.now() + 1500, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 1650, sessionId },
      { type: 'keydown', key: 'd', timestamp: Date.now() + 1800, sessionId }
    ];

    const eventResponse = await makeRequest('/events/batch', 'POST', { events });
    const eventData = JSON.parse(eventResponse);
    if (eventData.status === 'ok' && eventData.features && eventData.detection && eventData.baseline) {
      console.log('✅ Events processed - Features:', eventData.features.sampleSize, 'events');
      console.log('✅ Detection score:', eventData.detection.score, '(', eventData.detection.confidence, ')');
      testPassed++;
    } else {
      console.log('❌ Event processing failed');
      testFailed++;
    }

    // Test 3: Session End
    console.log('\n3️⃣ Testing /session/end...');
    const endResponse = await makeRequest('/session/end', 'POST', { sessionId });
    const endData = JSON.parse(endResponse);
    if (endData.status === 'ok' && endData.session.duration && endData.finalBaseline) {
      console.log('✅ Session ended - Duration:', Math.round(endData.session.duration / 1000), 'seconds');
      testPassed++;
    } else {
      console.log('❌ Session end failed');
      testFailed++;
    }

    // Test 4: Report Generation
    console.log('\n4️⃣ Testing /report/:sessionId...');
    const reportResponse = await makeRequest(`/report/${sessionId}`, 'GET');
    const reportData = JSON.parse(reportResponse);
    if (reportData.status === 'ok' && reportData.report && reportData.report.analysis) {
      console.log('✅ Report generated - Risk Level:', reportData.report.analysis.overallRisk);
      console.log('✅ Confidence:', reportData.report.analysis.confidence);
      testPassed++;
    } else {
      console.log('❌ Report generation failed');
      testFailed++;
    }

    // Test 5: Second Session (Baseline Learning)
    console.log('\n5️⃣ Testing baseline learning with second session...');
    const start2Response = await makeRequest('/session/start', 'POST', { userId: 'alice' });
    const start2Data = JSON.parse(start2Response);
    const sessionId2 = start2Data.sessionId;

    // Send more events for baseline learning
    const events2 = Array.from({ length: 20 }, (_, i) => ({
      type: 'keydown',
      key: String.fromCharCode(97 + (i % 26)), // a-z cycling
      timestamp: Date.now() + (i * 120), // ~120ms intervals
      sessionId: sessionId2
    }));

    await makeRequest('/events/batch', 'POST', { events: events2 });
    await makeRequest('/session/end', 'POST', { sessionId: sessionId2 });

    console.log('✅ Second session completed for baseline learning');
    testPassed++;

    // Test 6: Updated Baseline
    console.log('\n6️⃣ Testing updated baseline after learning...');
    const start3Response = await makeRequest('/session/start', 'POST', { userId: 'alice' });
    const start3Data = JSON.parse(start3Response);
    if (start3Data.baseline.sessionCount > 0) {
      console.log('✅ Baseline updated - Sessions:', start3Data.baseline.sessionCount);
      testPassed++;
    } else {
      console.log('❌ Baseline not updated');
      testFailed++;
    }

    // Clean up
    await makeRequest('/session/end', 'POST', { sessionId: start3Data.sessionId });

  } catch (error) {
    console.error('❌ API test failed:', error.message);
    testFailed++;
  }

  console.log(`\n📊 Test Results: ${testPassed} passed, ${testFailed} failed`);

  if (testFailed === 0) {
    console.log('🎉 All API integration tests passed!');
    console.log('🚀 System is production-ready!');
  } else {
    console.log('❌ Some tests failed - check server logs');
  }

  process.exit(testFailed > 0 ? 1 : 0);
}

function makeRequest(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(body);
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

testAPI();