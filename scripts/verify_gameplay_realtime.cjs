const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const executablePath = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
const baseUrl = process.env.GAMEPLAY_TEST_URL || 'http://localhost:3013';

async function main() {
  const browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext();
  const host = await context.newPage();
  const guest = await context.newPage();
  const actionOrder = [];

  await host.route('**/api/auth/session', (route) => route.fulfill({ json: { authenticated: false } }));
  await guest.route('**/api/auth/session', (route) => route.fulfill({ json: { authenticated: false } }));
  await host.route('**/api/room/action', async (route) => {
    const body = route.request().postDataJSON();
    actionOrder.push(body.action);
    if (body.action === 'SHOW_QUESTION') {
      const currentIndex = body.payload.question_index;
      return route.fulfill({ json: {
        success: true,
        state: {
          room_pin: '7860', phase: 'QUESTION_ACTIVE', current_group: 1,
          active_contestant_id: 'GUEST-01', current_question_index: currentIndex,
          current_fff_index: 0, selected_option: null, is_locked: false,
          is_revealed: false, host_revealed_result: false, eliminated_options: [],
          timer_seconds: 45, timer_active: true, timer_end_timestamp: Date.now() + 45000,
          call_friend: { active: false, phase: 'DIALING', friend_name: 'Friend', friend_avatar: '👤', friend_occupation: 'Teacher', suggested_option: 'B', confidence_percent: 0, advice_text: '', timer_seconds: 30 },
        },
        contestants: [],
        server_now: Date.now(),
      } });
    }
    if (body.action === 'FFF_ANNOUNCEMENT') {
      return route.fulfill({ json: {
        success: true,
        state: {
          room_pin: '7860', phase: 'FFF_ANNOUNCEMENT', current_group: body.payload.group_number,
          active_contestant_id: 'GUEST-01', current_question_index: 4,
          current_fff_index: body.payload.fff_index + 1, selected_option: null, is_locked: false,
          is_revealed: false, host_revealed_result: false, eliminated_options: [],
          timer_seconds: 45, timer_active: false, timer_end_timestamp: null,
          call_friend: { active: false, phase: 'DIALING', friend_name: 'Friend', friend_avatar: '👤', friend_occupation: 'Teacher', suggested_option: 'B', confidence_percent: 0, advice_text: '', timer_seconds: 30 },
        },
        contestants: [],
        server_now: Date.now(),
      } });
    }
    if (body.action === 'LOCK_FFF') {
      return route.fulfill({ json: {
        success: true,
        state: {
          room_pin: '7860', phase: 'FFF_LOCKED', current_group: 1,
          active_contestant_id: 'GUEST-01', current_question_index: 4,
          current_fff_index: 1, selected_option: null, is_locked: false,
          is_revealed: false, host_revealed_result: false, eliminated_options: [],
          timer_seconds: 0, timer_active: false, timer_end_timestamp: null,
          call_friend: { active: false, phase: 'DIALING', friend_name: 'Friend', friend_avatar: '👤', friend_occupation: 'Teacher', suggested_option: 'B', confidence_percent: 0, advice_text: '', timer_seconds: 30 },
        }, contestants: [], server_now: Date.now(),
      } });
    }
    if (body.action === 'REVEAL_FFF_LEADERBOARD') {
      return route.fulfill({ json: {
        success: true,
        state: {
          room_pin: '7860', phase: 'FFF_LEADERBOARD', current_group: 1,
          active_contestant_id: null, current_question_index: 4,
          current_fff_index: 1, selected_option: null, is_locked: false,
          is_revealed: false, host_revealed_result: false, eliminated_options: [],
          timer_seconds: 0, timer_active: false, timer_end_timestamp: null,
          call_friend: { active: false, phase: 'DIALING', friend_name: 'Friend', friend_avatar: '👤', friend_occupation: 'Teacher', suggested_option: 'B', confidence_percent: 0, advice_text: '', timer_seconds: 30 },
        }, contestants: [], server_now: Date.now(),
      } });
    }
    if (body.action === 'SELECT_OPTION') {
      return route.fulfill({ json: { success: true } });
    }
    if (body.action === 'CONFIRM_ANSWER') {
      return route.fulfill({ json: {
        success: true,
        answer_result: true,
        answer_registered: true,
        state: {
          room_pin: '7860', phase: 'ANSWER_LOCKED', current_group: 1,
          active_contestant_id: 'GUEST-01', current_question_index: 4,
          current_fff_index: 0, selected_option: body.payload.option, is_locked: true,
          is_revealed: true, host_revealed_result: true, eliminated_options: [],
          timer_seconds: 0, timer_active: false, timer_end_timestamp: null,
          call_friend: { active: false, phase: 'DIALING', friend_name: 'Friend', friend_avatar: '👤', friend_occupation: 'Teacher', suggested_option: 'B', confidence_percent: 0, advice_text: '', timer_seconds: 30 },
        },
        contestants: [], server_now: Date.now(),
      } });
    }
    return route.fulfill({ status: 400, json: { success: false, error: `Unexpected action ${body.action}` } });
  });
  await host.route('**/api/fff/start', async (route) => {
    actionOrder.push('FFF_START');
    return route.fulfill({ json: {
      success: true, server_start_time: Date.now(), server_deadline: Date.now() + 45000,
      server_now: Date.now(), question: {},
    } });
  });

  await Promise.all([
    host.goto(baseUrl, { waitUntil: 'domcontentloaded' }),
    guest.goto(baseUrl, { waitUntil: 'domcontentloaded' }),
  ]);
  await Promise.all([
    host.waitForFunction(() => Boolean(window.syncEngine)),
    guest.waitForFunction(() => Boolean(window.syncEngine)),
  ]);

  const starting = await host.evaluate(() => {
    const engine = window.syncEngine;
    const contestant = engine.getContestants().find((person) => person.id === 'GUEST-01') || engine.getContestants()[0];
    engine.state = {
      ...engine.getState(), room_pin: '7860', phase: 'ANSWER_LOCKED', current_group: contestant.group,
      active_contestant_id: contestant.id, current_question_index: 0, current_fff_index: 0,
      selected_option: 'A', is_locked: true, is_revealed: true, host_revealed_result: true,
      timer_active: false, timer_end_timestamp: null,
    };
    return { id: contestant.id, set: contestant.assigned_set, questionId: engine.getCurrentQuestion().id };
  });
  await guest.evaluate((contestantId) => {
    const engine = window.syncEngine;
    engine.state = {
      ...engine.getState(), room_pin: '7860', phase: 'ANSWER_LOCKED', current_group: 1,
      active_contestant_id: contestantId, current_question_index: 0, current_fff_index: 0,
      selected_option: 'A', is_locked: true, is_revealed: true, host_revealed_result: true,
    };
  }, starting.id);

  for (let expectedIndex = 1; expectedIndex <= 4; expectedIndex += 1) {
    await host.evaluate(() => { window.syncEngine.state.phase = 'ANSWER_LOCKED'; window.syncEngine.state.is_locked = true; window.syncEngine.state.is_revealed = true; });
    await host.evaluate(() => window.syncEngine.hostNextQuestion());
    await host.waitForFunction((index) => window.syncEngine.getState().current_question_index === index && window.syncEngine.getState().phase === 'QUESTION_ACTIVE', expectedIndex);
    await guest.waitForFunction((index) => window.syncEngine.getState().current_question_index === index && window.syncEngine.getState().phase === 'QUESTION_ACTIVE', expectedIndex);
    const ids = await Promise.all([
      host.evaluate(() => window.syncEngine.getCurrentQuestion()?.id),
      guest.evaluate(() => window.syncEngine.getCurrentQuestion()?.id),
    ]);
    assert.equal(ids[0], ids[1], `Host and guest question differ at index ${expectedIndex}`);
    assert.notEqual(ids[0], starting.questionId, 'Question progression did not change the question');
  }

  const answerRegistered = await host.evaluate(async () => {
    const engine = window.syncEngine;
    const question = engine.getCurrentQuestion();
    engine.state.phase = 'QUESTION_ACTIVE';
    engine.state.is_locked = false;
    engine.state.is_revealed = false;
    engine.state.host_revealed_result = false;
    await engine.hostSelectOption(question.correct_option);
    return engine.hostConfirmAnswer();
  });
  assert.equal(answerRegistered, true, 'Correct answer confirmation must wait for and report server registration');

  await host.evaluate(() => { window.syncEngine.state.phase = 'QUESTION_ACTIVE'; window.syncEngine.hostTriggerFFFAnnouncement(); });
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(actionOrder.includes('FFF_ANNOUNCEMENT'), false, 'FFF must not start over an active Hot Seat question');

  await host.evaluate(() => {
    window.syncEngine.state.phase = 'ROUND_COMPLETE';
    window.syncEngine.hostTriggerFFFAnnouncement();
    return window.syncEngine.fffAnnouncementWrite;
  });
  await host.waitForFunction(() => window.syncEngine.getState().phase === 'FFF_ANNOUNCEMENT');
  assert.equal(await host.evaluate(() => window.syncEngine.getState().current_fff_index), 1, 'Host must adopt the server-confirmed fresh FFF question index');
  const announcedIndex = await host.evaluate(() => {
    const engine = window.syncEngine;
    const before = engine.getState().current_fff_index;
    const staleState = { ...engine.getState(), phase: 'LOBBY', current_fff_index: Math.max(0, before - 1) };
    engine.handleIncomingEvent({
      type: 'STATE_SYNC', room_pin: '7860', sender_role: 'HOST', timestamp: Date.now() - 1000,
      data: { version: engine.localStateRevision - 1, state: staleState, contestants: engine.getContestants() },
    });
    return { current: engine.getState().current_fff_index, before };
  });
  assert.equal(announcedIndex.current, announcedIndex.before, 'A delayed host snapshot must not revert the newly selected FFF question');
  assert.equal(await host.evaluate(() => window.syncEngine.getState().phase), 'FFF_ANNOUNCEMENT', 'A delayed host snapshot must not revert the current phase');
  await host.evaluate(() => window.syncEngine.hostStartFFF());
  await host.waitForFunction(() => window.syncEngine.getState().phase === 'FFF_ACTIVE');
  await host.evaluate(() => {
    window.syncEngine.hostLockFFF();
    return window.syncEngine.hostRevealFFFLeaderboard();
  });
  await host.waitForFunction(() => window.syncEngine.getState().phase === 'FFF_LEADERBOARD');
  assert.deepEqual(actionOrder.slice(-4), ['FFF_ANNOUNCEMENT', 'FFF_START', 'LOCK_FFF', 'REVEAL_FFF_LEADERBOARD'], 'FFF actions must persist in the right order before dependent actions run');

  console.log('PASS: host and guest stay on the same question across Q2–Q5; progression advances one level; stale host snapshots cannot revert the FFF question; announcement/start/lock/reveal actions persist in order.');
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
