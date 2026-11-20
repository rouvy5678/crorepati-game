// scripts/verify_timer_live.js
const { chromium } = require('playwright');

const BRAVE_PATH = 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe';

async function verifyLiveTimer() {
  console.log('=== VERIFYING LIVE COUNTDOWN TIMERS IN BROWSER ===');
  const browser = await chromium.launch({
    executablePath: BRAVE_PATH,
    headless: true,
  });

  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Enter Host Control Studio
  await page.click('button:has-text("ENTER AS HOST")');
  await page.waitForSelector('text=/PRODUCTION CONTROL STUDIO/i', { timeout: 8000 });

  // -----------------------------------------------------------
  // 1. FFF TIMER (45s)
  // -----------------------------------------------------------
  console.log('1. Launching FFF Countdown (45s)...');
  await page.evaluate(() => {
    const freshBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Start Fresh FFF'));
    if (freshBtn) freshBtn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  await page.evaluate(() => {
    const launchBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Launch 45s FFF'));
    if (launchBtn) launchBtn.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // Sample FFF timer display
  const readings = [];
  for (let i = 0; i < 4; i++) {
    const text = await page.evaluate(() => {
      const clockEl = document.querySelector('.font-mono.text-xl, .font-mono.text-2xl');
      return clockEl ? clockEl.textContent?.trim() : null;
    });
    readings.push(text);
    console.log(`FFF Tick sample ${i}: ${text}`);
    await new Promise(r => setTimeout(r, 1050));
  }

  console.log('FFF Timer samples recorded:', readings);
  const numbers = readings.map(r => parseInt((r || '').replace(/\D/g, ''), 10)).filter(n => !isNaN(n));
  if (numbers.length >= 2 && numbers[numbers.length - 1] < numbers[0]) {
    console.log(`✓ FFF Countdown verified working: ${numbers[0]}s -> ${numbers[numbers.length - 1]}s!`);
  } else {
    throw new Error(`FFF Timer failed to count down: ${readings.join(', ')}`);
  }

  // -----------------------------------------------------------
  // 2. HOT SEAT QUESTION TIMER (45s)
  // -----------------------------------------------------------
  console.log('2. Bringing Contestant GUEST-01 to Hot Seat and starting Question 1 (45s)...');
  // Call GUEST-01 to hot seat via direct button or state
  await page.evaluate(() => {
    // In HostDashboard, Call button on GUEST-01 or bring to hot seat
    const callBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim() === 'Call');
    if (callBtns.length > 0) {
      callBtns[0].click();
    } else {
      // Find GUEST-01 in DOM
      // @ts-ignore
      const st = JSON.parse(localStorage.getItem('kbc_game_state') || '{}');
      st.active_contestant_id = 'GUEST-01';
      st.phase = 'CONTESTANT_INTRO';
      st.current_question_index = 0;
      st.timer_seconds = 45;
      st.timer_active = false;
      localStorage.setItem('kbc_game_state', JSON.stringify(st));
      window.dispatchEvent(new StorageEvent('storage', { key: 'kbc_game_state', newValue: JSON.stringify(st) }));
    }
  });

  await new Promise(r => setTimeout(r, 600));

  // Click "Show Question 1"
  console.log('Clicking "Show Question 1"...');
  await page.evaluate(() => {
    const showQBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Show Question 1'));
    if (showQBtn) showQBtn.click();
  });

  await new Promise(r => setTimeout(r, 600));

  // Sample Circular Timer over 4 seconds
  const qReadings = [];
  for (let i = 0; i < 4; i++) {
    const sec = await page.evaluate(() => {
      // Look for CircularTimer span in the center of the countdown circle
      const el = document.querySelector('div.rounded-full span.font-mono.tracking-tighter');
      return el ? el.textContent?.trim() : null;
    });
    qReadings.push(sec);
    console.log(`Hot Seat Circular Timer sample ${i}: ${sec}s`);
    await new Promise(r => setTimeout(r, 1050));
  }

  console.log('Hot Seat Timer samples recorded:', qReadings);
  const qNumbers = qReadings.map(r => parseInt(r || '', 10)).filter(n => !isNaN(n));
  if (qNumbers.length >= 2 && qNumbers[qNumbers.length - 1] < qNumbers[0]) {
    console.log(`✓ Hot Seat Circular Countdown verified working: ${qNumbers[0]}s -> ${qNumbers[qNumbers.length - 1]}s!`);
  } else {
    throw new Error(`Hot Seat Timer failed to count down: ${qReadings.join(', ')}`);
  }

  // -----------------------------------------------------------
  // 3. TEST PAUSE AND RESUME
  // -----------------------------------------------------------
  console.log('3. Testing Pause Timer button...');
  await page.evaluate(() => {
    const pauseBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Pause Timer'));
    if (pauseBtn) pauseBtn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  const p1 = await page.evaluate(() => document.querySelector('div.rounded-full span.font-mono.tracking-tighter')?.textContent?.trim());
  await new Promise(r => setTimeout(r, 1500));
  const p2 = await page.evaluate(() => document.querySelector('div.rounded-full span.font-mono.tracking-tighter')?.textContent?.trim());

  console.log(`Paused sample 1: ${p1}s, sample 2: ${p2}s`);
  if (p1 && p1 === p2) {
    console.log('✓ Timer successfully remained paused!');
  } else {
    throw new Error(`Timer did not pause: ${p1} vs ${p2}`);
  }

  console.log('4. Testing Resume Timer button...');
  await page.evaluate(() => {
    const resumeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Resume Timer'));
    if (resumeBtn) resumeBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  const res = await page.evaluate(() => document.querySelector('div.rounded-full span.font-mono.tracking-tighter')?.textContent?.trim());
  console.log(`Resumed sample: ${res}s`);
  if (parseInt(res || '0', 10) < parseInt(p2 || '0', 10)) {
    console.log('✓ Timer successfully resumed ticking down!');
  } else {
    throw new Error(`Timer did not resume: was ${p2}, now ${res}`);
  }

  console.log('🎉 ALL COUNTDOWN TIMERS ARE 100% WORKING AND VERIFIED!');
  await browser.close();
}

verifyLiveTimer().catch(err => {
  console.error('Timer verification failed:', err);
  process.exit(1);
});
