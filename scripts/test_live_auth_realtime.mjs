import { randomBytes, randomUUID } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { SignJWT, decodeJwt } from 'jose';

const envFile = process.argv[2];
if (envFile) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const name = trimmed.slice(0, separator);
    let value = trimmed.slice(separator + 1);
    if (value.startsWith('"') && value.endsWith('"')) {
      try { value = JSON.parse(value); } catch { value = value.slice(1, -1); }
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1);
    }
    process.env[name] = value;
  }
}

const required = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
  'SUPABASE_JWT_SECRET',
  'HOST_SECRET_PIN',
  'SESSION_SECRET',
];
for (const name of required) if (!process.env[name]) throw new Error(`Missing ${name}`);

const port = 3187;
const origin = `http://127.0.0.1:${port}`;
const results = [];
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let server;
let fixtureRoomPin;

function record(name, ok, detail = '') {
  results.push({ name, status: ok ? 'PASS' : 'FAIL', ...(detail ? { detail } : {}) });
}

function cookieFrom(response) {
  const header = response.headers.get('set-cookie');
  if (!header) return '';
  return header.split(';', 1)[0];
}

async function request(path, { cookie = '', method = 'GET', body, headers = {} } = {}) {
  const response = await fetch(`${origin}${path}`, {
    method,
    headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(cookie ? { cookie } : {}), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    redirect: 'manual',
  });
  const text = await response.text();
  let json = {};
  try { json = JSON.parse(text); } catch {}
  return { response, json, cookie: cookieFrom(response) };
}

async function waitForServer() {
  for (let n = 0; n < 80; n += 1) {
    try {
      const response = await fetch(origin, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Preview test server did not become ready.');
}

async function loginHost(roomPin) {
  const result = await request('/api/auth/host-login', {
    method: 'POST', body: { pin: process.env.HOST_SECRET_PIN, room_pin: roomPin },
  });
  if (!result.response.ok || !result.cookie) throw new Error('Host login failed.');
  return { cookie: result.cookie, body: result.json };
}

async function loginGuest(roomPin, accessCode) {
  const result = await request('/api/auth/guest-login', {
    method: 'POST', body: { room_pin: roomPin, access_code: accessCode },
  });
  if (!result.response.ok || !result.cookie) throw new Error('Guest login failed.');
  return { cookie: result.cookie, body: result.json };
}

function join(client, topic, onEvent = () => {}) {
  return new Promise((resolve) => {
    const channel = client.channel(topic, {
      config: { private: true, broadcast: { ack: true, self: false } },
    });
    channel.on('broadcast', { event: 'AUTH_TEST' }, onEvent);
    const timer = setTimeout(() => resolve({ channel, status: 'TIMEOUT' }), 12000);
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        clearTimeout(timer);
        resolve({ channel, status });
      }
    });
  });
}

function realtimeClient(cookie) {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, publishable, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    accessToken: async () => {
      const response = await fetch(`${origin}/api/auth/realtime-token`, { headers: { cookie }, cache: 'no-store' });
      if (!response.ok) throw new Error('Token endpoint rejected the session.');
      return (await response.json()).token;
    },
  });
}

async function cleanupFixture() {
  if (fixtureRoomPin) {
    await admin.from('game_rooms').delete().eq('room_pin', fixtureRoomPin);
    fixtureRoomPin = undefined;
  }
}

async function run() {
  const build = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
    cwd: process.cwd(), env: process.env, encoding: 'utf8', windowsHide: true, timeout: 150000,
  });
  if (build.status !== 0) throw new Error('Production build failed with Preview environment.');
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--port', String(port)], {
    cwd: process.cwd(), env: process.env, stdio: 'ignore', windowsHide: true,
  });
  await waitForServer();

  const publicClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, publishable, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anonViewRead = await publicClient.from('public_questions').select('id').limit(1);
  const serverViewRead = await admin.from('public_questions').select('id').limit(1);
  record('Public role cannot read public_questions directly', !!anonViewRead.error);
  record('Server role can read the security-invoker public_questions view', !serverViewRead.error && (serverViewRead.data?.length || 0) > 0);

  // Every authenticated test uses an isolated disposable room to avoid changing
  // any existing room state or revoking any existing user's sessions.
  fixtureRoomPin = `T${randomBytes(4).toString('hex').toUpperCase()}`;
  const testContestantId = `TEST-${randomUUID().slice(0, 8)}`;
  const testAccessCode = `TST-${randomBytes(6).toString('hex').toUpperCase()}`;
  const { error: roomInsertError } = await admin.from('game_rooms').insert({ room_pin: fixtureRoomPin });
  if (roomInsertError) throw new Error('Unable to create isolated database test room.');
  const { error: roomPhaseError } = await admin.from('game_rooms').update({
    phase: 'FFF_ANNOUNCEMENT', current_group: 1, current_fff_index: 0,
  }).eq('room_pin', fixtureRoomPin);
  if (roomPhaseError) throw new Error('Unable to prepare isolated FFF test room.');
  const { error: contestantInsertError } = await admin.from('contestants').insert({
    id: testContestantId, room_pin: fixtureRoomPin, name: 'Security Test Contestant', access_code: testAccessCode,
    group_number: 1, assigned_set: 1, status: 'ELIGIBLE_FOR_FFF',
  });
  if (contestantInsertError) throw new Error('Unable to create isolated database test contestant.');

  const wrongHost = await request('/api/auth/host-login', { method: 'POST', body: { pin: 'invalid-test-pin', room_pin: fixtureRoomPin } });
  record('Invalid host PIN rejected', wrongHost.response.status === 401);
  const host = await loginHost(fixtureRoomPin);
  record('Host login and HttpOnly cookie', host.body.role === 'HOST' && /HttpOnly/i.test(host.response.headers.get('set-cookie') || ''));

  const guest = await loginGuest(fixtureRoomPin, testAccessCode);
  const session = await request('/api/auth/session', { cookie: guest.cookie });
  record('Guest login binds server identity', session.json.authenticated === true && session.json.contestant?.id === testContestantId && session.json.role === 'GUEST');

  const tokenResponse = await request('/api/auth/realtime-token', { cookie: guest.cookie });
  const realtimeClaims = decodeJwt(tokenResponse.json.token || 'e30.e30.e30');
  record('Realtime token is Supabase-signed and short lived', tokenResponse.response.ok && realtimeClaims.role === 'authenticated' && (realtimeClaims.exp - realtimeClaims.iat) === 120);

  const hostRealtime = realtimeClient(host.cookie);
  const guestRealtime = realtimeClient(guest.cookie);
  const hostJoin = await join(hostRealtime, `crorepati:room:${fixtureRoomPin}`);
  const guestJoin = await join(guestRealtime, `crorepati:room:${fixtureRoomPin}`);
  record('Host may subscribe to its room', hostJoin.status === 'SUBSCRIBED', hostJoin.status);
  record('Guest may subscribe only as its assigned room member', guestJoin.status === 'SUBSCRIBED', guestJoin.status);

  const crossRoom = await join(guestRealtime, 'crorepati:room:9999');
  record('Cross-room subscription rejected', crossRoom.status !== 'SUBSCRIBED', crossRoom.status);

  if (guestJoin.status === 'SUBSCRIBED') {
    const sendResult = await guestJoin.channel.send({ type: 'broadcast', event: 'HOST_COMMAND', payload: { action: 'RESET_GAME' } });
    record('Guest cannot send host commands over Realtime', sendResult !== 'ok');
  } else {
    record('Guest cannot send host commands over Realtime', false, 'Guest room subscription failed first.');
  }

  const fakeHostHeader = await request('/api/room/action', {
    method: 'POST', headers: { 'x-host-token': process.env.HOST_SECRET_PIN },
    body: { action: 'RESET_GAME', room_pin: fixtureRoomPin },
  });
  record('Legacy browser host token is not accepted', fakeHostHeader.response.status === 403);

  const guestAction = await request('/api/room/action', {
    method: 'POST', cookie: guest.cookie,
    body: { action: 'SELECT_OPTION', payload: { option: 'A' } },
  });
  record('Guest cannot select a Hot Seat answer', guestAction.response.status === 403);

  const expired = await new SignJWT({ session_id: randomUUID(), role: 'GUEST', room_pin: fixtureRoomPin, contestant_id: testContestantId })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' }).setIssuer('crorepati-app').setAudience('crorepati-app')
    .setIssuedAt(Math.floor(Date.now() / 1000) - 120).setExpirationTime(Math.floor(Date.now() / 1000) - 60)
    .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
  const expiredSession = await request('/api/auth/session', { cookie: `crorepati_session=${expired}` });
  record('Expired application token rejected', expiredSession.response.status === 401);

  const badCookie = guest.cookie.replace(/.$/, (c) => c === 'A' ? 'B' : 'A');
  const tampered = await request('/api/auth/session', { cookie: badCookie });
  record('Tampered token signature rejected', tampered.response.status === 401);

  record('Fixture guest can join its assigned private room', guestJoin.status === 'SUBSCRIBED', guestJoin.status);
  const start = await request('/api/fff/start', {
    method: 'POST', cookie: host.cookie, body: { room_pin: fixtureRoomPin, fff_index: 0, group_number: 1 },
  });
  record('Live FFF round starts in isolated Supabase room', start.response.ok && !JSON.stringify(start.json).includes('correct_order'));

  const firstSubmit = await request('/api/fff/submit', {
    method: 'POST', cookie: guest.cookie,
    body: { order: ['A', 'B', 'C', 'D'], contestant_id: 'ATTEMPTED-IMPERSONATION', room_pin: fixtureRoomPin },
  });
  record('Live FFF submission uses cookie identity and server timing', firstSubmit.response.ok && typeof firstSubmit.json.time_taken_ms === 'number' && !('is_correct' in firstSubmit.json));
  const storedSubmission = await admin.from('fff_submissions').select('contestant_id, time_taken_ms')
    .eq('fff_round_id', start.json.round_id).maybeSingle();
  record('FFF submission stored for authenticated contestant only', storedSubmission.data?.contestant_id === testContestantId && storedSubmission.data.time_taken_ms > 0);

  const duplicateSubmit = await request('/api/fff/submit', {
    method: 'POST', cookie: guest.cookie, body: { order: ['A', 'B', 'C', 'D'] },
  });
  record('Duplicate live FFF submission rejected', !duplicateSubmit.response.ok);

  const lock = await request('/api/room/action', { method: 'POST', cookie: host.cookie, body: { action: 'LOCK_FFF' } });
  const persisted = await request('/api/room/state', { cookie: host.cookie });
  record('Host-only FFF lock persists in Supabase', lock.response.ok && persisted.json.state?.phase === 'FFF_LOCKED');

  const { error: setHotSeatError } = await admin.from('game_rooms').update({
    phase: 'QUESTION_ACTIVE', active_contestant_id: testContestantId, current_question_index: 0,
  }).eq('room_pin', fixtureRoomPin);
  if (setHotSeatError) throw new Error('Unable to prepare isolated Hot Seat test.');

  const hostQuestion = await request('/api/questions/current', { cookie: host.cookie });
  const guestQuestion = await request('/api/questions/current', { cookie: guest.cookie });
  record('Correct answer is returned to authenticated host', !!hostQuestion.json.question?.correct_option);
  record('Correct answer is not returned to guest', guestQuestion.response.ok && !('correct_option' in (guestQuestion.json.question || {})));

  const guestHostAction = await request('/api/room/action', {
    method: 'POST', cookie: guest.cookie, body: { action: 'SELECT_OPTION', payload: { option: 'A' } },
  });
  record('Guest Hot Seat selection rejected in active phase', guestHostAction.response.status === 403);
  const hostSelect = await request('/api/room/action', {
    method: 'POST', cookie: host.cookie, body: { action: 'SELECT_OPTION', payload: { option: 'A' } },
  });
  record('Authenticated host can select a Hot Seat answer', hostSelect.response.ok && hostSelect.json.state?.selected_option === 'A');

  const friend = await request('/api/room/action', { method: 'POST', cookie: host.cookie, body: { action: 'TRIGGER_CALL_FRIEND' } });
  const guestState = await request('/api/room/state', { cookie: guest.cookie });
  record('Correct answer remains private in call-a-friend state', friend.response.ok && guestState.json.state?.call_friend?.suggested_option === null);

  const fixtureLogout = await request('/api/auth/logout', { method: 'POST', cookie: guest.cookie });
  const revoked = await request('/api/auth/session', { cookie: guest.cookie });
  const oldRealtime = await join(guestRealtime, `crorepati:room:${fixtureRoomPin}`);
  record('Logout revokes the server session', fixtureLogout.response.ok && revoked.response.status === 401);
  record('Revoked session cannot join a private Realtime room', oldRealtime.status !== 'SUBSCRIBED', oldRealtime.status);

  const reconnected = await loginGuest(fixtureRoomPin, testAccessCode);
  const reconnectCheck = await request('/api/auth/session', { cookie: reconnected.cookie });
  record('Guest can reconnect with a fresh authenticated session', reconnectCheck.json.authenticated === true && reconnectCheck.json.contestant?.id === testContestantId);

  await hostJoin.channel.unsubscribe();
  await guestJoin.channel.unsubscribe();
  await crossRoom.channel.unsubscribe();
  await oldRealtime.channel.unsubscribe();
  await hostRealtime.removeAllChannels();
  await guestRealtime.removeAllChannels();

  await request('/api/auth/logout', { method: 'POST', cookie: host.cookie });
  await request('/api/auth/logout', { method: 'POST', cookie: host.cookie });
  await request('/api/auth/logout', { method: 'POST', cookie: reconnected.cookie });
}

try {
  await run();
} catch (error) {
  record('Live integration execution', false, error instanceof Error ? error.message : 'Unknown failure');
} finally {
  await cleanupFixture();
  server?.kill();
}

console.log(JSON.stringify({ total: results.length, passed: results.filter((r) => r.status === 'PASS').length, failed: results.filter((r) => r.status === 'FAIL').length, results }, null, 2));
if (results.some((result) => result.status === 'FAIL')) process.exitCode = 1;
