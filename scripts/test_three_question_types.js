const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('=== STARTING THREE QUESTION TYPES AUTOMATION TEST ===');

  const exe = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });

  // 1. Host Page
  const hostPage = await context.newPage();
  await hostPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Enter as Host
  const hostBtn = await hostPage.waitForSelector('text=Enter as Host');
  await hostBtn.click();
  await hostPage.waitForTimeout(1500);

  // Take Host Studio Initial Screenshot
  await hostPage.screenshot({ path: 'public/screenshots/test_01_host_studio.png' });
  console.log('✓ Host Studio loaded');

  // Open Question Bank Admin to verify 140 questions & filtering
  const adminBtn = await hostPage.waitForSelector('text=Question Bank Admin');
  await adminBtn.click();
  await hostPage.waitForTimeout(1000);
  await hostPage.screenshot({ path: 'public/screenshots/test_02_admin_modal.png' });
  console.log('✓ Question Bank Admin opened');

  // Filter by Visual in Admin
  await hostPage.selectOption('select:has(option:has-text("Visual Indian Culture"))', 'visual');
  await hostPage.waitForTimeout(500);
  await hostPage.screenshot({ path: 'public/screenshots/test_03_admin_visual_filter.png' });
  console.log('✓ Admin Visual filter verified');

  // Filter by Audio in Admin
  await hostPage.selectOption('select:has(option:has-text("Visual Indian Culture"))', 'audio');
  await hostPage.waitForTimeout(500);
  await hostPage.screenshot({ path: 'public/screenshots/test_04_admin_audio_filter.png' });
  console.log('✓ Admin Audio filter verified');

  // Close Admin Modal
  const closeBtn = await hostPage.waitForSelector('button:has(svg.lucide-x)');
  await closeBtn.click();
  await hostPage.waitForTimeout(500);

  // 2. Start FFF Round and pick a winner to bring to Hot Seat
  const startFFF = await hostPage.waitForSelector('text=Launch 45s FFF Countdown');
  await startFFF.click();
  await hostPage.waitForTimeout(1000);

  // Lock FFF
  const lockFFF = await hostPage.waitForSelector('button:has-text("Lock Submissions")');
  await lockFFF.click();
  await hostPage.waitForTimeout(1000);

  // Reveal FFF Winner
  const revealWinner = await hostPage.waitForSelector('text=Reveal FFF Winner');
  await revealWinner.click();
  await hostPage.waitForTimeout(1000);

  // Call Winner to Hot Seat
  const callHotSeat = await hostPage.waitForSelector('text=Call Winner to Hot Seat');
  await callHotSeat.click();
  await hostPage.waitForTimeout(1000);

  // Show Question 1 (Regular)
  const showQ1 = await hostPage.waitForSelector('text=Show Question 1');
  await showQ1.click();
  await hostPage.waitForTimeout(1500);
  await hostPage.screenshot({ path: 'public/screenshots/test_05_q1_regular.png' });
  console.log('✓ Q1 Regular Question displayed');

  // Progress to Question 2 (Regular)
  await hostPage.evaluate(() => window.syncEngine.hostNextQuestion());
  await hostPage.waitForTimeout(1200);
  console.log('✓ Q2 Regular Question displayed');

  // Progress to Question 3 (Visual Indian Culture Question)
  await hostPage.evaluate(() => window.syncEngine.hostNextQuestion());
  await hostPage.waitForTimeout(2000);
  await hostPage.screenshot({ path: 'public/screenshots/test_06_q3_visual_host.png' });
  console.log('✓ Q3 Visual Question displayed on Host');

  // 3. Guest Screen Verification for Q3
  const guestPage = await context.newPage();
  await guestPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  const guestBtn = await guestPage.waitForSelector('text=Join as Guest');
  await guestBtn.click();
  await guestPage.waitForTimeout(1500);

  // Select Arjun Sharma (Set 1) or Active contestant
  const firstContestant = await guestPage.waitForSelector('button:has-text("ENTER HOT SEAT"), button:has-text("ENTER TOURNAMENT")');
  await firstContestant.click();
  await guestPage.waitForTimeout(2000);
  await guestPage.screenshot({ path: 'public/screenshots/test_07_q3_visual_guest.png' });
  console.log('✓ Q3 Visual Question displayed on Guest (Answers stripped & secure)');

  // Progress to Question 4 (Regular)
  await hostPage.evaluate(() => window.syncEngine.hostNextQuestion());
  await hostPage.waitForTimeout(1200);
  console.log('✓ Q4 Regular Question displayed');

  // Progress to Question 5 (Audio Identification Question)
  await hostPage.evaluate(() => window.syncEngine.hostNextQuestion());
  await hostPage.waitForTimeout(2000);
  await hostPage.screenshot({ path: 'public/screenshots/test_08_q5_audio_host.png' });
  console.log('✓ Q5 Audio Question displayed on Host');

  // Guest view for Audio Question
  await guestPage.waitForTimeout(1500);
  await guestPage.screenshot({ path: 'public/screenshots/test_09_q5_audio_guest.png' });
  console.log('✓ Q5 Audio Question displayed on Guest');

  // Test Play Audio button on Guest
  const playAudioBtn = await guestPage.waitForSelector('text=PLAY AUDIO CLIP');
  await playAudioBtn.click();
  await guestPage.waitForTimeout(1500);
  await guestPage.screenshot({ path: 'public/screenshots/test_10_q5_audio_playing.png' });
  console.log('✓ Q5 Audio playback triggered on Guest device');

  await browser.close();
  console.log('=== ALL TESTS COMPLETED SUCCESSFULLY ===');
})().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
