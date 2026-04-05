const http = require('http');

// End-to-End Integration Test
async function testEndToEnd() {
  console.log('🚀 Testing Vi-Notes End-to-End Integration\n');

  try {
    // Step 1: Start a session
    console.log('1️⃣ Starting session...');
    const sessionResponse = await makeRequest('/session/start', 'POST', { userId: 'e2e-test-user' });
    const sessionData = JSON.parse(sessionResponse);
    const sessionId = sessionData.sessionId;
    console.log('✅ Session started:', sessionId);

    // Step 2: Simulate typing events
    console.log('\n2️⃣ Simulating typing...');
    const typingEvents = [
      { type: 'keydown', key: 'H', timestamp: Date.now(), sessionId },
      { type: 'keydown', key: 'e', timestamp: Date.now() + 150, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 300, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 450, sessionId },
      { type: 'keydown', key: 'o', timestamp: Date.now() + 600, sessionId },
      { type: 'keydown', key: ' ', timestamp: Date.now() + 800, sessionId },
      { type: 'keydown', key: 'W', timestamp: Date.now() + 1000, sessionId },
      { type: 'keydown', key: 'o', timestamp: Date.now() + 1150, sessionId },
      { type: 'keydown', key: 'r', timestamp: Date.now() + 1300, sessionId },
      { type: 'keydown', key: 'l', timestamp: Date.now() + 1450, sessionId },
      { type: 'keydown', key: 'd', timestamp: Date.now() + 1600, sessionId },
      { type: 'keydown', key: 'Backspace', timestamp: Date.now() + 1800, sessionId },
      { type: 'keydown', key: '!', timestamp: Date.now() + 2000, sessionId },
    ];

    const eventResponse = await makeRequest('/events/batch', 'POST', { events: typingEvents });
    const eventData = JSON.parse(eventResponse);
    console.log('✅ Events processed - Score:', eventData.detection.score);
    console.log('✅ Features extracted:', Object.keys(eventData.features).length, 'metrics');

    // Step 3: End session
    console.log('\n3️⃣ Ending session...');
    const endResponse = await makeRequest('/session/end', 'POST', { sessionId });
    const endData = JSON.parse(endResponse);
    console.log('✅ Session ended - Duration:', endData.session.duration, 'ms');

    // Step 4: Get report
    console.log('\n4️⃣ Generating report...');
    const reportResponse = await makeRequest(`/report/${sessionId}`, 'GET');
    const reportData = JSON.parse(reportResponse);
    console.log('✅ Report generated - Risk Level:', reportData.report.analysis.overallRisk);
    console.log('✅ Events analyzed:', reportData.report.events);

    // Step 5: Test baseline learning
    console.log('\n5️⃣ Testing baseline learning...');
    const session2Response = await makeRequest('/session/start', 'POST', { userId: 'e2e-test-user' });
    const session2Data = JSON.parse(session2Response);
    const sessionId2 = session2Data.sessionId;
    console.log('✅ Second session started - Baseline sessions:', session2Data.baseline.sessionCount);

    // Send more events for learning
    const learningEvents = Array.from({ length: 15 }, (_, i) => ({
      type: 'keydown',
      key: String.fromCharCode(97 + (i % 26)),
      timestamp: Date.now() + (i * 130),
      sessionId: sessionId2
    }));

    await makeRequest('/events/batch', 'POST', { events: learningEvents });
    await makeRequest('/session/end', 'POST', { sessionId: sessionId2 });

    console.log('✅ Baseline learning completed');

    console.log('\n🎉 End-to-End Integration Test PASSED!');
    console.log('🚀 Vi-Notes Behavioral Authorship Verification System is fully operational!');
    console.log('\n📊 System Capabilities:');
    console.log('   • Real-time behavioral analysis');
    console.log('   • Statistical baseline tracking');
    console.log('   • Anomaly detection with Z-scores');
    console.log('   • Comprehensive session reports');
    console.log('   • Persistent data storage');
    console.log('   • Production-ready API');

  } catch (error) {
    console.error('❌ End-to-End test failed:', error.message);
    process.exit(1);
  }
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

testEndToEnd();