import { createApp } from './src/app.js';
import { connectDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';

const app = createApp();
await connectDatabase(env.mongodbUri);
const server = app.listen(0);
const port = await new Promise(r => server.on('listening', () => r(server.address().port)));
const api = `http://127.0.0.1:${port}/api`;
const email = `test${Date.now()}@example.edu`;
const pass = 'password123';

let tests = 0, passed = 0;

async function t(name, fn) {
  tests++;
  try {
    await fn();
    console.log(`✓ ${name}`);
    passed++;
  } catch(e) {
    console.log(`✗ ${name}: ${e.message}`);
  }
}

console.log('=== TESTING ALL 5 FEATURES ===\n');

let token = '';
await t('F1: Register user', async () => {
  const r = await fetch(`${api}/auth/register`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password:pass})});
  if(!r.ok) throw new Error('register failed');
  const d = await r.json();
  if(!d.token) throw new Error('no token');
  token = d.token;
});

await t('F1: Login user', async () => {
  const r = await fetch(`${api}/auth/login`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password:pass})});
  if(!r.ok) throw new Error('login failed');
});

let sid = '';
await t('F2: Create session', async () => {
  const r = await fetch(`${api}/sessions`, {method:'POST', headers:{'Content-Type':'application/json', 'Authorization':`Bearer ${token}`}, body:JSON.stringify({title:'Test',content:'hello'})});
  if(!r.ok) throw new Error('create failed');
  const d = await r.json();
  if(!d.session?.id) throw new Error('no id');
  sid = d.session.id;
});

await t('F3: Save keystroke events', async () => {
  const r = await fetch(`${api}/sessions/${sid}`, {method:'PATCH', headers:{'Content-Type':'application/json', 'Authorization':`Bearer ${token}`}, body:JSON.stringify({events:[{eventType:'keyDown',keyType:'printable',interKeyDelayMs:120,occurredAt:new Date().toISOString()},{eventType:'keyHold',keyType:'printable',keyHoldMs:90,occurredAt:new Date().toISOString()}]})});
  if(!r.ok) throw new Error('update failed');
});

await t('F4: Save paste event', async () => {
  const r = await fetch(`${api}/sessions/${sid}`, {method:'PATCH', headers:{'Content-Type':'application/json', 'Authorization':`Bearer ${token}`}, body:JSON.stringify({events:[{eventType:'paste',pastedLength:15,occurredAt:new Date().toISOString()}]})});
  if(!r.ok) throw new Error('paste failed');
});

await t('F5: Retrieve session data', async () => {
  const r = await fetch(`${api}/sessions/${sid}`, {headers:{'Authorization':`Bearer ${token}`}});
  if(!r.ok) throw new Error('get failed');
  const d = await r.json();
  if(d.session?.typingEventCount < 3) throw new Error('events not saved');
});

await t('F5: List all sessions', async () => {
  const r = await fetch(`${api}/sessions`, {headers:{'Authorization':`Bearer ${token}`}});
  if(!r.ok) throw new Error('list failed');
  const d = await r.json();
  if(!Array.isArray(d.sessions)) throw new Error('not array');
});

await t('F5: End session', async () => {
  const r = await fetch(`${api}/sessions/${sid}`, {method:'PATCH', headers:{'Content-Type':'application/json', 'Authorization':`Bearer ${token}`}, body:JSON.stringify({endSession:true})});
  if(!r.ok) throw new Error('end failed');
});

console.log(`\n=== RESULTS ===`);
console.log(`Passed: ${passed}/${tests}`);
if(passed === tests) console.log('✓ ALL FEATURES WORKING PERFECTLY');
else console.log(`✗ SOME FEATURES FAILED: ${tests - passed} issue(s)`);

await new Promise(r => server.close(r));
process.exit(passed === tests ? 0 : 1);
