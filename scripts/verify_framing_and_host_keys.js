const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });
  const page = await context.newPage();

  // Bypass intro animation
  await page.addInitScript(() => {
    sessionStorage.setItem('kbc_has_seen_intro', 'true');
  });

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click Launch Host Studio button
  console.log('Clicking Launch Host Studio...');
  const hostBtn = page.locator('text=HOST CONTROL STUDIO').or(page.locator('text=Launch Host Studio'));
  await hostBtn.first().click();
  await page.waitForTimeout(1500);

  const outDir = path.join(__dirname, '../public/screenshots');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const previewBox = page.locator('main.lg\\:col-span-6');

  // 1. Enter FFF Active Stage
  console.log('Triggering FFF Round...');
  await page.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostTriggerFFFAnnouncement();
      sync.hostStartFFF();
    }
  });
  await page.waitForTimeout(800);

  console.log('Capturing FFF Active Preview...');
  await page.screenshot({ path: path.join(outDir, 'verify_01_fff_host_1366x768.png') });
  if (await previewBox.count() > 0) {
    await previewBox.screenshot({ path: path.join(outDir, 'verify_01b_fff_preview_crop.png') });
  }

  // 2. Bring Contestant to Hot Seat: Q1 (Regular Question)
  console.log('Transitioning to Hot Seat Q1 (Regular)...');
  await page.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostBringToHotSeat('GUEST-01');
      sync.hostShowQuestion();
    }
  });
  await page.waitForTimeout(1000);

  console.log('Capturing Q1 Regular Question...');
  await page.screenshot({ path: path.join(outDir, 'verify_02_q1_regular_host.png') });
  if (await previewBox.count() > 0) {
    await previewBox.screenshot({ path: path.join(outDir, 'verify_02b_q1_preview_crop.png') });
  }

  // 3. Advance to Q3 (Mystery Face Question)
  console.log('Advancing to Q3 (Mystery Face)...');
  await page.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.state.current_question_index = 2; // Q3
      sync.state.phase = 'QUESTION_ACTIVE';
      sync.state.selected_option = null;
      sync.state.is_locked = false;
      sync.state.is_revealed = false;
      sync.broadcast('STATE_SYNC', { state: sync.state, contestants: sync.contestants });
    }
  });
  await page.waitForTimeout(1000);

  console.log('Capturing Q3 Mystery Visual Question...');
  await page.screenshot({ path: path.join(outDir, 'verify_03_q3_visual_host.png') });
  if (await previewBox.count() > 0) {
    await previewBox.screenshot({ path: path.join(outDir, 'verify_03b_q3_preview_crop.png') });
  }

  // 4. Advance to Q5 (Audio Indian Song Question)
  console.log('Advancing to Q5 (Audio Indian Song)...');
  await page.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.state.current_question_index = 4; // Q5
      sync.state.phase = 'QUESTION_ACTIVE';
      sync.state.selected_option = null;
      sync.state.is_locked = false;
      sync.state.is_revealed = false;
      sync.broadcast('STATE_SYNC', { state: sync.state, contestants: sync.contestants });
    }
  });
  await page.waitForTimeout(1000);

  console.log('Capturing Q5 Indian Song Audio Question...');
  await page.screenshot({ path: path.join(outDir, 'verify_04_q5_audio_host.png') });
  if (await previewBox.count() > 0) {
    await previewBox.screenshot({ path: path.join(outDir, 'verify_04b_q5_preview_crop.png') });
  }

  await browser.close();
  console.log('All verification captures completed successfully!');
}

verifyScreenshots().catch((err) => {
  console.error('Error in verification:', err);
  process.exit(1);
});
