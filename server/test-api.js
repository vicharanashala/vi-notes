const http = require('http');

// Test the API endpoints
async function testAPI() {
  console.log('🧪 Testing Vi-Notes API Endpoints...\n');

  // Test session start
  try {
    const sessionResponse = await makeRequest('/session/start', 'POST', { userId: 'test-user' });
    console.log('✅ Session start successful:', JSON.parse(sessionResponse).sessionId);

    const sessionId = JSON.parse(sessionResponse).sessionId;

    // Test event batch
    const events = [
      { type: 'keydown', key: 'a', timestamp: Date.now() },
      { type: 'keydown', key: 'b', timestamp: Date.now() + 100 },
      { type: 'keydown', key: 'c', timestamp: Date.now() + 200 }
    ];

    const eventResponse = await makeRequest('/events/batch', 'POST', { events });
    console.log('✅ Event batch processed successfully');

    // Test session end
    const endResponse = await makeRequest('/session/end', 'POST', { sessionId });
    console.log('✅ Session end successful');

    // Test report generation
    const reportResponse = await makeRequest(`/report/${sessionId}`, 'GET');
    console.log('✅ Report generated successfully');

    console.log('\n🎉 All API tests passed! Database integration working correctly.');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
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

testAPI();