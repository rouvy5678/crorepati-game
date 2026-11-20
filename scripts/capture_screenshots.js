// scripts/capture_screenshots.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BRAVE_PATH = 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe';
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'screenshots');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function capture() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Launching headless browser via Brave at:', BRAVE_PATH);
  const browser = await chromium.launch({
    executablePath: BRAVE_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });

  try {
    // -------------------------------------------------------------
    // 0. OPENING TELEVISION INTRO SEQUENCE
    // -------------------------------------------------------------
    console.log('0/12: Capturing 00_opening_intro.png...');
    const pageHost = await context.newPage();
    await pageHost.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await sleep(1500);
    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '00_opening_intro.png'),
      fullPage: false,
    });
    console.log('✓ 00_opening_intro.png captured');

    // Skip or wait for intro to finish
    await pageHost.evaluate(() => {
      const skip = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Skip Intro'));
      if (skip) skip.click();
    });
    await sleep(1000);

    // -------------------------------------------------------------
    // 1. HOMEPAGE
    // -------------------------------------------------------------
    console.log('1/12: Capturing 01_homepage.png...');
    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '01_homepage.png'),
      fullPage: false,
    });
    console.log('✓ 01_homepage.png captured');

    // -------------------------------------------------------------
    // 2. HOST CONTROL STUDIO
    // -------------------------------------------------------------
    console.log('2/12: Capturing 02_host_control_studio.png...');
    await pageHost.click('button:has-text("ENTER AS HOST")');
    await pageHost.waitForSelector('text=/PRODUCTION CONTROL/i', { timeout: 10000 });
    await sleep(2000);
    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '02_host_control_studio.png'),
      fullPage: false,
    });
    console.log('✓ 02_host_control_studio.png captured');

    // Also capture host studio at 1366x768 to verify zero-clipping laptop layout
    await pageHost.setViewportSize({ width: 1366, height: 768 });
    await sleep(800);
    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '02b_host_laptop_1366x768.png'),
      fullPage: false,
    });
    console.log('✓ 02b_host_laptop_1366x768.png captured');
    await pageHost.setViewportSize({ width: 1920, height: 1080 });
    await sleep(500);

    // -------------------------------------------------------------
    // 3. GUEST WAITING SCREEN
    // -------------------------------------------------------------
    console.log('3/12: Capturing 03_guest_waiting_screen.png...');
    const pageGuest = await context.newPage();
    await pageGuest.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await sleep(800);
    await pageGuest.evaluate(() => {
      const skip = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Skip Intro'));
      if (skip) skip.click();
    });
    await sleep(800);
    await pageGuest.click('button:has-text("JOIN AS GUEST")');
    await pageGuest.waitForSelector('text=/JOIN AS CONTESTANT/i', { timeout: 10000 });
    // Click submit to join as GUEST-01 (Aarav Sharma)
    await pageGuest.click('button[type="submit"]');
    await sleep(2000);
    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '03_guest_waiting_screen.png'),
      fullPage: false,
    });
    console.log('✓ 03_guest_waiting_screen.png captured');

    // -------------------------------------------------------------
    // 4 & 5. FFF ROUND: GUEST & HOST SCREENS
    // -------------------------------------------------------------
    console.log('4 & 5/12: Starting FFF Round and capturing FFF host & guest screens...');
    // In Host, start fresh FFF announcement
    try {
      await pageHost.locator('button', { hasText: 'Start Fresh FFF Round' }).click({ timeout: 5000 });
    } catch {}
    await sleep(1200);

    // Host launches 45s countdown
    try {
      await pageHost.locator('button', { hasText: 'Launch 45s FFF Countdown' }).click({ timeout: 5000 });
    } catch {}
    await sleep(1500);

    console.log('Capturing 05_fff_host_screen.png...');
    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '05_fff_host_screen.png'),
      fullPage: false,
    });
    console.log('✓ 05_fff_host_screen.png captured');

    console.log('Capturing 04_fff_guest_screen.png...');
    await sleep(500);
    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '04_fff_guest_screen.png'),
      fullPage: false,
    });
    console.log('✓ 04_fff_guest_screen.png captured');

    // -------------------------------------------------------------
    // 6. FFF WINNER ANNOUNCEMENT
    // -------------------------------------------------------------
    console.log('6/12: Submitting FFF and capturing 06_fff_winner_announcement.png...');
    // Guest submits guaranteed correct order
    await pageGuest.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.guestSubmitFFF(['B', 'D', 'A', 'C'], 'GUEST-01');
      }
    });
    await sleep(1000);

    // Host reveals FFF winner
    await pageHost.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.hostLockFFF();
        window.syncEngine.hostRevealFFFLeaderboard();
      }
    });
    await sleep(2000);

    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '06_fff_winner_announcement.png'),
      fullPage: false,
    });
    console.log('✓ 06_fff_winner_announcement.png captured');

    // -------------------------------------------------------------
    // 7. HOT SEAT STAGE
    // -------------------------------------------------------------
    console.log('7/12: Calling winner to Hot Seat and capturing 07_hotseat_stage.png...');
    await pageHost.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.hostBringToHotSeat('GUEST-01');
        window.syncEngine.hostShowQuestion();
      }
    });
    await sleep(2500);

    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '07_hotseat_stage.png'),
      fullPage: false,
    });
    console.log('✓ 07_hotseat_stage.png captured');

    // -------------------------------------------------------------
    // 8. 50:50 LIFELINE
    // -------------------------------------------------------------
    console.log('8/12: Triggering 50:50 and capturing 08_fifty_fifty_animation.png...');
    await pageHost.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.hostTrigger5050();
      }
    });
    await sleep(2000);

    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '08_fifty_fifty_animation.png'),
      fullPage: false,
    });
    console.log('✓ 08_fifty_fifty_animation.png captured');

    // -------------------------------------------------------------
    // 9. CALL A FRIEND LIFELINE
    // -------------------------------------------------------------
    console.log('9/12: Triggering Call A Friend and capturing 09_call_friend_animation.png...');
    await pageHost.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.hostTriggerCallFriend();
      }
    });
    // Wait for realistic dialer and friend advice bubble
    await sleep(5000);

    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '09_call_friend_animation.png'),
      fullPage: false,
    });
    console.log('✓ 09_call_friend_animation.png captured');

    // Dismiss call friend modal
    await pageHost.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.hostDismissCallFriend();
      }
    });
    await sleep(1000);

    // -------------------------------------------------------------
    // 10. CORRECT ANSWER HOST SCREEN (PRIVATE VERIFICATION)
    // -------------------------------------------------------------
    console.log('10/12: Selecting and locking answer, capturing 10_correct_answer_host_screen.png...');
    // Guest selects and locks answer
    await pageGuest.evaluate(() => {
      if (window.syncEngine) {
        window.syncEngine.guestSelectOption('B', 'GUEST-01');
        window.syncEngine.guestLockAnswer('GUEST-01');
      }
    });
    await sleep(1500);

    await pageHost.screenshot({
      path: path.join(OUTPUT_DIR, '10_correct_answer_host_screen.png'),
      fullPage: false,
    });
    console.log('✓ 10_correct_answer_host_screen.png captured');
    console.log('✓ 10_correct_answer_host_screen.png captured');
    console.log('✓ 10_correct_answer_host_screen.png captured');

    // -------------------------------------------------------------
    // 11. FINAL WINNER SCREEN
    // -------------------------------------------------------------
    console.log('11/11: Finalizing tournament and capturing 11_final_winner_screen.png...');
    await pageHost.evaluate(() => {
      const stored = localStorage.getItem('kbc_contestants_state');
      let conts = stored ? JSON.parse(stored) : [];
      if (conts && conts.length > 0) {
        conts[0].score = 100000;
        conts[0].questions_completed = 7;
        conts[0].status = 'COMPLETED';
        if (conts[1]) { conts[1].score = 50000; conts[1].questions_completed = 6; conts[1].status = 'COMPLETED'; }
        if (conts[2]) { conts[2].score = 25000; conts[2].questions_completed = 5; conts[2].status = 'COMPLETED'; }
        localStorage.setItem('kbc_contestants_state', JSON.stringify(conts));
      }

      const st = {
        room_id: 'ROOM-ALPHA',
        room_pin: '7860',
        phase: 'FINAL_RESULTS',
        current_group: 4,
        active_contestant_id: null,
        current_question_index: 0,
        current_fff_index: 0,
        selected_option: null,
        is_locked: false,
        is_revealed: false,
        eliminated_options: [],
        call_friend: { active: false },
        timer_seconds: 0,
        timer_active: false,
        host_revealed_result: false,
        last_updated_at: Date.now(),
      };
      localStorage.setItem('kbc_game_state', JSON.stringify(st));
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'kbc_game_state',
        newValue: JSON.stringify(st)
      }));
    });
    await sleep(2500);

    await pageGuest.screenshot({
      path: path.join(OUTPUT_DIR, '11_final_winner_screen.png'),
      fullPage: false,
    });
    console.log('✓ 11_final_winner_screen.png captured');

    // -------------------------------------------------------------
    // RESPONSIVE SCREENSHOT CHECKS (Laptop 1366x768 & Mobile 390x844)
    // -------------------------------------------------------------
    console.log('Capturing responsive tests (1366x768 and 390x844)...');
    const pageLaptop = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await pageLaptop.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await sleep(1000);
    await pageLaptop.screenshot({
      path: path.join(OUTPUT_DIR, 'responsive_laptop_1366x768.png'),
    });
    await pageLaptop.close();

    const pageMobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await pageMobile.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await sleep(1000);
    await pageMobile.screenshot({
      path: path.join(OUTPUT_DIR, 'responsive_mobile_390x844.png'),
    });
    await pageMobile.close();

    console.log('🎉 ALL SCREENSHOTS SUCCESSFULLY CAPTURED IN public/screenshots/');
  } catch (error) {
    console.error('Error during screenshot capture:', error);
  } finally {
    await browser.close();
  }
}

capture();
