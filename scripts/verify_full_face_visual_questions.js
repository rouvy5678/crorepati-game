const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyFullFaceVisualQuestions() {
  console.log('=== CROREPATI: FULL FACE PERSONALITY VISUAL QUESTION VERIFICATION ===');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });

  const outDir = path.join(__dirname, '../public/screenshots');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const hostPage = await context.newPage();
  const guestPage = await context.newPage();

  // Bypass intro animation
  await hostPage.addInitScript(() => {
    sessionStorage.setItem('kbc_has_seen_intro', 'true');
  });
  await guestPage.addInitScript(() => {
    sessionStorage.setItem('kbc_has_seen_intro', 'true');
  });

  // 1. Launch Host
  console.log('[1/4] Launching Host Production Control...');
  await hostPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await hostPage.waitForTimeout(1000);
  const hostBtn = hostPage.locator('button:has-text("ENTER AS HOST")').or(hostPage.locator('text=Launch Host Studio'));
  await hostBtn.first().click();
  await hostPage.waitForTimeout(1500);

  // 2. Launch Guest (Login as GUEST-01)
  console.log('[2/4] Logging in Guest as GUEST-01...');
  await guestPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await guestPage.waitForTimeout(1000);
  const guestBtn = guestPage.locator('button:has-text("JOIN AS GUEST")').or(guestPage.locator('text=JOIN AS GUEST'));
  await guestBtn.first().click();
  await guestPage.waitForTimeout(1000);

  const enterArenaBtn = guestPage.locator('button:has-text("ENTER CONTESTANT ARENA")').or(guestPage.locator('button[type="submit"]'));
  if (await enterArenaBtn.first().isVisible()) {
    await enterArenaBtn.first().click();
    await guestPage.waitForTimeout(1500);
  }

  // 3. Set Q3 on Hot Seat for Set 1 (Amitabh Bachchan)
  console.log('[3/4] Bringing GUEST-01 to Hot Seat Question 3 (Full Face Portrait)...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostBringToHotSeat('GUEST-01');
      sync.state.current_question_index = 2; // Q3
      sync.state.phase = 'QUESTION_ACTIVE';
      sync.state.selected_option = null;
      sync.state.is_locked = false;
      sync.state.is_revealed = false;
      sync.broadcast('STATE_SYNC', { state: sync.state, contestants: sync.contestants });
    }
  });
  await hostPage.waitForTimeout(2000);

  // Audit Guest Page
  const guestAudit = await guestPage.evaluate(() => {
    const textContent = document.body.innerText;
    const imgEl = document.querySelector('img[alt*="Amitabh"], img[src*="pers_full_01"]');
    const allImages = Array.from(document.querySelectorAll('img')).map(i => i.src);
    return {
      textContainsMystery: textContent.toLowerCase().includes('mystery'),
      textContainsLevel: textContent.toLowerCase().includes('level 1') || textContent.toLowerCase().includes('level 2'),
      textContainsExtraClue: textContent.toLowerCase().includes('extra clue'),
      questionText: textContent.includes('Identify this legendary Indian film personality shown in the photograph:'),
      fullImageFound: allImages.some(src => src.includes('/assets/questions/images/full/pers_full_01.jpg')),
      allImages
    };
  });

  console.log('Guest Page Visual Audit for Q3 (Amitabh Bachchan):');
  console.log(' - Mystery Concept Completely Removed:', !guestAudit.textContainsMystery ? 'PASS ✓' : 'FAIL ✗');
  console.log(' - Masking Levels Completely Removed:', !guestAudit.textContainsLevel ? 'PASS ✓' : 'FAIL ✗');
  console.log(' - Extra Clues Completely Removed:', !guestAudit.textContainsExtraClue ? 'PASS ✓' : 'FAIL ✗');
  console.log(' - Clean Direct Question Text:', guestAudit.questionText ? 'PASS ✓' : 'FAIL ✗');
  console.log(' - Authentic Full Face Photo Loaded:', guestAudit.fullImageFound ? 'PASS ✓' : 'FAIL ✗');

  console.log('Capturing Q3 Amitabh Bachchan Full Face Screenshots...');
  await hostPage.screenshot({ path: path.join(outDir, 'verify_visual_q3_host_amitabh.png') });
  await guestPage.screenshot({ path: path.join(outDir, 'verify_visual_q3_guest_amitabh.png') });

  // 4. Test Set 16: Dr. A.P.J. Abdul Kalam
  console.log('[4/4] Testing Set 16: Dr. A.P.J. Abdul Kalam (Full Face Portrait)...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostBringToHotSeat('GUEST-16');
      sync.state.current_question_index = 2; // Q3
      sync.state.phase = 'QUESTION_ACTIVE';
      sync.state.selected_option = null;
      sync.state.is_locked = false;
      sync.state.is_revealed = false;
      sync.broadcast('STATE_SYNC', { state: sync.state, contestants: sync.contestants });
    }
  });
  await hostPage.waitForTimeout(2000);

  const kalamAudit = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const q = sync.getCurrentQuestion();
    return {
      id: q ? q.id : null,
      question: q ? q.question : null,
      image_file: q ? q.image_file : null,
      correct: q ? q.correct_option : null,
      correct_name: q ? q.options[q.correct_option] : null
    };
  });
  console.log('Set 16 Question Info:', kalamAudit);
  console.log('Set 16 Full Face Image Path:', kalamAudit.image_file === '/assets/questions/images/full/pers_full_16.jpg' ? 'PASS ✓' : 'FAIL ✗');

  await hostPage.screenshot({ path: path.join(outDir, 'verify_visual_q3_host_kalam.png') });

  await browser.close();
  console.log('=== FULL FACE VERIFICATION COMPLETED SUCCESSFULLY ===');
}

verifyFullFaceVisualQuestions().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
