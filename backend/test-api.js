const http = require('http');

const reqData = JSON.stringify({ email: 'test@example.com', password: 'password123' });

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': reqData.length
  }
};

const req = http.request(options, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Register response:', res.statusCode, data));
});
req.on('error', e => console.error(e));
req.write(reqData);
req.end();
