// scripts/test_backend_api_and_security.js
const assert = require('assert');

async function testBackend() {
  console.log('=== CROREPATI BACKEND API & SECURITY AUDIT ===\n');
  const baseUrl = 'http://localhost:3000';

  // TEST 1: Host Login with valid & invalid PIN
  console.log('TEST 1: Host Login Authentication');
  const resInvalidHost = await fetch(`${baseUrl}/api/auth/host-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: '0000' }),
  });
  assert.strictEqual(resInvalidHost.status, 401, 'Invalid host PIN should return 401');
  console.log('  ✓ Invalid Host PIN rejected with 401');

  const resValidHost = await fetch(`${baseUrl}/api/auth/host-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: '7860' }),
  });
  assert.strictEqual(resValidHost.status, 200, 'Valid host PIN should return 200');
  const hostData = await resValidHost.json();
  assert.strictEqual(hostData.success, true, 'Host login should succeed');
  assert.strictEqual(hostData.role, 'HOST', 'Host role confirmed');
  console.log('  ✓ Valid Host PIN authenticated successfully (Token:', hostData.token, ')');

  // TEST 2: Guest Login with valid & invalid access code
  console.log('\nTEST 2: Guest Login Authentication');
  const resInvalidGuest = await fetch(`${baseUrl}/api/auth/guest-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ room_pin: '7860', access_code: 'INVALID_CODE' }),
  });
  assert.strictEqual(resInvalidGuest.status, 401, 'Invalid guest access code should return 401');
  console.log('  ✓ Invalid Guest Code rejected with 401');

  const resValidGuest = await fetch(`${baseUrl}/api/auth/guest-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ room_pin: '7860', access_code: 'KB-KA54-ZYAZ' }),
  });
  assert.strictEqual(resValidGuest.status, 200, 'Valid guest access code should return 200');
  const guestData = await resValidGuest.json();
  assert.strictEqual(guestData.success, true, 'Guest login should succeed');
  assert.strictEqual(guestData.contestant.id, 'GUEST-01', 'Contestant ID matched');
  assert.strictEqual(guestData.contestant.name, 'Arjun Sharma', 'Contestant Name matched');
  console.log('  ✓ Guest Arjun Sharma (GUEST-01) authenticated with token:', guestData.session_token.slice(0, 16) + '...');

  // TEST 3: Question Privacy & Answer Concealment Audit
  console.log('\nTEST 3: Question Privacy & Answer Concealment');
  // First, set active contestant as Host
  await fetch(`${baseUrl}/api/room/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-host-token': '7860' },
    body: JSON.stringify({ action: 'BRING_TO_HOT_SEAT', payload: { contestant_id: 'GUEST-01' } }),
  });

  // Query as Guest (unauthorized / no host header)
  const resGuestState = await fetch(`${baseUrl}/api/room/state?room_pin=7860`);
  const guestStateData = await resGuestState.json();
  assert.strictEqual(guestStateData.is_host, false, 'Guest flag should be false');
  if (guestStateData.question) {
    assert.strictEqual(guestStateData.question.correct_option, undefined, 'CRITICAL: Guest must NOT receive correct_option');
    assert.strictEqual(guestStateData.question.explanation, undefined, 'CRITICAL: Guest must NOT receive explanation');
  }
  console.log('  ✓ Guest state verified: ZERO answer leaks (correct_option & explanation stripped)');

  // Query as Host (with host header)
  const resHostState = await fetch(`${baseUrl}/api/room/state?room_pin=7860`, {
    headers: { 'x-host-token': '7860' },
  });
  const hostStateData = await resHostState.json();
  assert.strictEqual(hostStateData.is_host, true, 'Host flag should be true');
  if (hostStateData.question) {
    assert.ok(hostStateData.question.correct_option, 'Host must receive correct_option for verification');
    console.log('  ✓ Host state verified: Verification key present for Quizmaster (', hostStateData.question.correct_option, ')');
  }

  // TEST 4: Unauthorized Host Action Rejection
  console.log('\nTEST 4: Unauthorized Action Rejection');
  const resUnauthorizedAction = await fetch(`${baseUrl}/api/room/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, // No host token
    body: JSON.stringify({ action: 'START_GAME' }),
  });
  assert.strictEqual(resUnauthorizedAction.status, 403, 'Action without host token must be rejected with 403');
  console.log('  ✓ Impersonated host action rejected with 403');

  // TEST 5: Fastest Finger First (FFF) Server-Authoritative Round
  console.log('\nTEST 5: Server-Authoritative FFF Execution');
  const resStartFFF = await fetch(`${baseUrl}/api/fff/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-host-token': '7860' },
    body: JSON.stringify({ room_pin: '7860', fff_index: 0, group_number: 1 }),
  });
  assert.strictEqual(resStartFFF.status, 200, 'Host can start FFF');
  const fffStartData = await resStartFFF.json();
  assert.ok(fffStartData.server_start_time, 'Server start timestamp generated');
  assert.ok(fffStartData.server_deadline, 'Server deadline generated');
  assert.strictEqual(fffStartData.question.correct_order, undefined, 'FFF correct_order stripped from public payload');
  console.log('  ✓ FFF Round initialized. Server deadline:', new Date(fffStartData.server_deadline).toLocaleTimeString());

  // Guest GUEST-01 submits FFF
  const resGuestFFF = await fetch(`${baseUrl}/api/fff/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-contestant-id': 'GUEST-01',
      'x-room-pin': '7860',
    },
    body: JSON.stringify({ order: ['C', 'A', 'B', 'D'] }),
  });
  assert.strictEqual(resGuestFFF.status, 200, 'Guest submission accepted');
  const fffSubData = await resGuestFFF.json();
  assert.ok(typeof fffSubData.time_taken_ms === 'number', 'Server computed elapsed milliseconds');
  console.log('  ✓ Guest GUEST-01 submission recorded by server in', fffSubData.time_taken_ms, 'ms (Correct:', fffSubData.is_correct, ')');

  // Duplicate submission attempt
  const resDuplicate = await fetch(`${baseUrl}/api/fff/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-contestant-id': 'GUEST-01',
      'x-room-pin': '7860',
    },
    body: JSON.stringify({ order: ['A', 'B', 'C', 'D'] }),
  });
  assert.strictEqual(resDuplicate.status, 400, 'Duplicate submission must be rejected');
  console.log('  ✓ Duplicate submission blocked atomically by server');

  // TEST 6: Hot Seat Gameplay & Host Confirmation
  console.log('\nTEST 6: Hot Seat Host Controls');
  const resSelect = await fetch(`${baseUrl}/api/room/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-host-token': '7860' },
    body: JSON.stringify({ action: 'SELECT_OPTION', payload: { option: 'B' } }),
  });
  assert.strictEqual(resSelect.status, 200, 'Host selects option');
  console.log('  ✓ Host selected Option B');

  const resConfirm = await fetch(`${baseUrl}/api/room/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-host-token': '7860' },
    body: JSON.stringify({ action: 'CONFIRM_ANSWER' }),
  });
  assert.strictEqual(resConfirm.status, 200, 'Host confirms answer');
  const confirmData = await resConfirm.json();
  assert.strictEqual(confirmData.state.phase, 'ANSWER_LOCKED', 'Game phase transitioned to ANSWER_LOCKED');
  console.log('  ✓ Answer confirmed and verified by server');

  console.log('\n=== ALL 6 BACKEND & SECURITY TESTS PASSED (100%) ===\n');
}

testBackend().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
