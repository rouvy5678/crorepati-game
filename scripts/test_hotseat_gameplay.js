const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('=== TESTING HOT SEAT GAMEPLAY WITH 3 QUESTION TYPES ===');

  const exe = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });

  // 1. Open Host Page
  const hostPage = await context.newPage();
  await hostPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Enter as Host
  await hostPage.click('text=Enter as Host');
  await hostPage.waitForTimeout(1000);

  // Directly set Arjun Sharma (GUEST-01) on hot seat via syncEngine
  await hostPage.evaluate(() => {
    window.syncEngine.hostBringToHotSeat('GUEST-01');
    window.syncEngine.hostShowQuestion();
  });
  await hostPage.waitForTimeout(1200);

  // Screenshot Q1 (Regular Question)
  await hostPage.screenshot({ path: 'public/screenshots/q1_regular_host.png' });
  console.log('✓ Q1 Regular Question captured');

  // 2. Open Guest Page in separate tab
  const guestPage = await context.newPage();
  await guestPage.addInitScript(() => sessionStorage.setItem('kbc_has_seen_intro', 'true'));
  await guestPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Wait for login or directly select Arjun Sharma
  const guestBtn = await guestPage.waitForSelector('text=Join as Guest');
  await guestBtn.click();
  await guestPage.waitForTimeout(1000);

  // Select Arjun Sharma from dropdown or click
  const selectContestant = await guestPage.$('select');
  if (selectContestant) {
    await guestPage.selectOption('select', 'GUEST-01');
    const submitBtn = await guestPage.$('button[type="submit"]');
    if (submitBtn) await submitBtn.click();
  }
  await guestPage.waitForTimeout(1500);

  // Advance to Q3: Visual Indian Culture Question
  await hostPage.evaluate(() => {
    // Current is index 0 (Q1). Advance to index 2 (Q3)
    window.syncEngine.state.current_question_index = 2;
    window.syncEngine.state.phase = 'QUESTION_ACTIVE';
    window.syncEngine.state.selected_option = null;
    window.syncEngine.state.is_locked = false;
    window.syncEngine.state.is_revealed = false;
    window.syncEngine.broadcast('STATE_SYNC', { state: window.syncEngine.state, contestants: window.syncEngine.contestants });
  });
  await hostPage.waitForTimeout(2000);
  await guestPage.waitForTimeout(2000);

  // Capture Host Q3 Visual
  await hostPage.screenshot({ path: 'public/screenshots/q3_visual_host.png' });
  console.log('✓ Q3 Visual Question captured on Host');

  // Capture Guest Q3 Visual
  await guestPage.screenshot({ path: 'public/screenshots/q3_visual_guest.png' });
  console.log('✓ Q3 Visual Question captured on Guest');

  // Guest selects option on Q3
  await guestPage.evaluate(() => {
    window.syncEngine.guestSelectOption('A', 'GUEST-01');
  });
  await guestPage.waitForTimeout(800);
  await guestPage.screenshot({ path: 'public/screenshots/q3_visual_guest_selected.png' });
  console.log('✓ Q3 Visual Question guest selection captured');

  // Advance to Q5: Audio Identification Question (Set 1 = Sitar Raga Yaman)
  await hostPage.evaluate(() => {
    window.syncEngine.state.current_question_index = 4; // index 4 = Q5
    window.syncEngine.state.phase = 'QUESTION_ACTIVE';
    window.syncEngine.state.selected_option = null;
    window.syncEngine.state.is_locked = false;
    window.syncEngine.state.is_revealed = false;
    window.syncEngine.broadcast('STATE_SYNC', { state: window.syncEngine.state, contestants: window.syncEngine.contestants });
  });
  await hostPage.waitForTimeout(2000);
  await guestPage.waitForTimeout(2000);

  // Capture Host Q5 Audio
  await hostPage.screenshot({ path: 'public/screenshots/q5_audio_host.png' });
  console.log('✓ Q5 Audio Question captured on Host');

  // Capture Guest Q5 Audio
  await guestPage.screenshot({ path: 'public/screenshots/q5_audio_guest.png' });
  console.log('✓ Q5 Audio Question captured on Guest');

  // Click Play Audio on Guest
  const playBtn = await guestPage.waitForSelector('text=PLAY AUDIO CLIP');
  await playBtn.click();
  await guestPage.waitForTimeout(1500);

  // Capture Audio Waveform Playing on Guest
  await guestPage.screenshot({ path: 'public/screenshots/q5_audio_guest_playing.png' });
  console.log('✓ Q5 Audio Waveform Playing captured on Guest');

  // Guest locks answer A
  await guestPage.evaluate(() => {
    window.syncEngine.guestSelectOption('A', 'GUEST-01');
    window.syncEngine.guestLockAnswer('GUEST-01');
  });
  await guestPage.waitForTimeout(1000);
  await guestPage.screenshot({ path: 'public/screenshots/q5_audio_guest_locked.png' });
  console.log('✓ Q5 Audio Guest Answer Locked captured');

  // Host reveals answer
  await hostPage.evaluate(() => {
    window.syncEngine.hostRevealAnswer();
  });
  await hostPage.waitForTimeout(1500);
  await hostPage.screenshot({ path: 'public/screenshots/q5_audio_host_revealed.png' });
  await guestPage.screenshot({ path: 'public/screenshots/q5_audio_guest_revealed.png' });
  console.log('✓ Q5 Audio Answer Revealed captured on Host and Guest');

  // Also test a Funny Audio question (Set 11, Q5)
  await hostPage.evaluate(() => {
    window.syncEngine.hostBringToHotSeat('GUEST-11');
    window.syncEngine.state.current_question_index = 4;
    window.syncEngine.state.phase = 'QUESTION_ACTIVE';
    window.syncEngine.state.selected_option = null;
    window.syncEngine.state.is_locked = false;
    window.syncEngine.state.is_revealed = false;
    window.syncEngine.broadcast('STATE_SYNC', { state: window.syncEngine.state, contestants: window.syncEngine.contestants });
  });
  await hostPage.waitForTimeout(1500);
  await hostPage.screenshot({ path: 'public/screenshots/q5_funny_audio_host.png' });
  console.log('✓ Q5 Funny Audio Question captured on Host');

  await browser.close();
  console.log('=== ALL GAMEPLAY TESTS COMPLETED SUCCESSFULLY ===');
})().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
