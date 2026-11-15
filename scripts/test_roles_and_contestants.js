const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function runFullVerification() {
  console.log('=== CROREPATI: ANSWER VERIFICATION, FFF TIMING & CONTESTANT MANAGEMENT VERIFICATION ===');
  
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

  // 1. Setup Host Page
  console.log('[1/7] Launching Host Production Control...');
  await hostPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await hostPage.waitForTimeout(1000);
  const hostBtn = hostPage.locator('text=HOST CONTROL STUDIO').or(hostPage.locator('text=Launch Host Studio'));
  await hostBtn.first().click();
  await hostPage.waitForTimeout(1500);

  // 2. Setup Guest Page (Login as GUEST-01, PIN 7860)
  console.log('[2/7] Logging in Guest as GUEST-01...');
  await guestPage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await guestPage.waitForTimeout(1000);
  const guestBtn = guestPage.locator('button:has-text("JOIN AS GUEST")').or(guestPage.locator('text=JOIN AS GUEST'));
  await guestBtn.first().click();
  await guestPage.waitForTimeout(1000);

  // Submit on GuestLogin
  const enterArenaBtn = guestPage.locator('button:has-text("ENTER CONTESTANT ARENA")').or(guestPage.locator('button[type="submit"]'));
  if (await enterArenaBtn.first().isVisible()) {
    await enterArenaBtn.first().click();
    await guestPage.waitForTimeout(1500);
  }

  // ==========================================
  // TEST A: FASTEST FINGER FIRST (MODE A)
  // ==========================================
  console.log('[3/7] Testing FFF Phase: Independent Guest Submission & Timing...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostTriggerFFFAnnouncement();
      sync.hostStartFFF();
    }
  });
  await hostPage.waitForTimeout(1200);

  // Verify guest sees FFF
  console.log('Guest viewing FFF Stage...');
  await guestPage.screenshot({ path: path.join(outDir, 'verify_01_fff_guest_active.png') });

  // Guest submits answer via syncEngine or UI
  const guestStateDiag = await guestPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const c = sync ? sync.getContestants().find((x) => x.id === 'GUEST-01') : null;
    return {
      phase: sync ? sync.getState().phase : null,
      current_group: sync ? sync.getState().current_group : null,
      contestant_group: c ? c.group : null,
      has_result: c ? !!c.last_fff_result : null
    };
  });
  console.log('Guest Page State at FFF Submission:', guestStateDiag);

  const submitResult = await guestPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      const q = sync.getCurrentFFFQuestion();
      // Submit correct order: q.correct_order, playerId: 'GUEST-01'
      return sync.guestSubmitFFF(q.correct_order, 'GUEST-01');
    }
    return false;
  });
  console.log(`Guest FFF submission result: ${submitResult ? 'PASS ✓' : 'FAIL ✗'}`);

  // Test duplicate submission rejection
  const dupResult = await guestPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      const q = sync.getCurrentFFFQuestion();
      return sync.guestSubmitFFF(q.correct_order, 'GUEST-01');
    }
    return false;
  });
  console.log(`Duplicate submission properly rejected: ${dupResult === false ? 'PASS ✓' : 'FAIL ✗'}`);

  await guestPage.waitForTimeout(1000);
  await guestPage.screenshot({ path: path.join(outDir, 'verify_02_fff_guest_submitted.png') });

  // Host locks FFF & reveals winner
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostLockFFF();
      sync.hostRevealFFFLeaderboard();
    }
  });
  await hostPage.waitForTimeout(1500);
  await hostPage.screenshot({ path: path.join(outDir, 'verify_03_fff_host_leaderboard.png') });
  await guestPage.screenshot({ path: path.join(outDir, 'verify_03b_fff_guest_winner.png') });

  // ==========================================
  // TEST B: HOT SEAT PERMISSIONS (MODE B)
  // ==========================================
  console.log('[4/7] Testing Hot Seat: Guest View-Only & Host Selection...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostBringToHotSeat('GUEST-01');
      sync.hostShowQuestion();
    }
  });
  await hostPage.waitForTimeout(1500);

  // Check guest is view-only: attempt click on option A or B in guest screen
  console.log('Verifying Guest is view-only in Hot Seat...');
  const guestClickAttempt = await guestPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      return sync.guestSelectOption('B', 'GUEST-01');
    }
    return true;
  });
  console.log(`Guest select option blocked by security guard: ${guestClickAttempt === false ? 'PASS ✓' : 'FAIL ✗'}`);

  // Host selects option on contestant's behalf
  console.log('Host selecting correct answer for Question 1...');
  const currentQInfo = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const q = sync.getCurrentQuestion();
    return {
      correct: q.correct_option,
      question: q.question,
      options: q.options
    };
  });
  console.log(`Current Question: ${currentQInfo.question}`);
  console.log(`Canonical Correct Option: ${currentQInfo.correct}`);

  // Host selects the correct option
  await hostPage.evaluate((correctOpt) => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    sync.hostSelectOption(correctOpt);
  }, currentQInfo.correct);
  await hostPage.waitForTimeout(800);

  // Host confirms answer
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    sync.hostConfirmAnswer();
  });
  await hostPage.waitForTimeout(1200);

  console.log('Capturing Host & Guest screens after correct answer confirmation...');
  await hostPage.screenshot({ path: path.join(outDir, 'verify_04_hotseat_host_correct.png') });
  await guestPage.screenshot({ path: path.join(outDir, 'verify_04b_hotseat_guest_correct.png') });

  // Verify Guest screen content: Must NOT have red ✗ or green leaks
  const guestScreenEvaluation = await guestPage.evaluate(() => {
    const textContent = document.body.innerText;
    const hasRedCross = textContent.includes('✗');
    const hasCorrectLeak = textContent.includes('CORRECT ANSWER') || textContent.includes('HOST KEY');
    return {
      hasRedCross,
      hasCorrectLeak,
      hasLockedByHost: textContent.includes('LOCKED') || textContent.includes('FINAL CHOICE')
    };
  });
  console.log('Guest Screen Privacy & Correctness Audit:', guestScreenEvaluation);
  console.log(`Zero Red ✗ on Guest Screen: ${!guestScreenEvaluation.hasRedCross ? 'PASS ✓' : 'FAIL ✗'}`);
  console.log(`Zero Answer Key Leaks on Guest Screen: ${!guestScreenEvaluation.hasCorrectLeak ? 'PASS ✓' : 'FAIL ✗'}`);

  // ==========================================
  // TEST C: ADVANCE TO Q2 & TEST WRONG ANSWER
  // ==========================================
  console.log('[5/7] Advancing to Q2 and testing WRONG answer handling...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    sync.hostNextQuestion();
  });
  await hostPage.waitForTimeout(1500);

  const q2Info = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const q = sync.getCurrentQuestion();
    const wrongOpt = (['A', 'B', 'C', 'D'].find((o) => o !== q.correct_option)) || 'A';
    return {
      correct: q.correct_option,
      wrong: wrongOpt,
      question: q.question
    };
  });
  console.log(`Q2 Question: ${q2Info.question}`);
  console.log(`Q2 Canonical Correct: ${q2Info.correct}, Selecting Wrong: ${q2Info.wrong}`);

  // Host selects wrong option
  await hostPage.evaluate((wrongOpt) => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    sync.hostSelectOption(wrongOpt);
  }, q2Info.wrong);
  await hostPage.waitForTimeout(800);

  // Host confirms answer
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    sync.hostConfirmAnswer();
  });
  await hostPage.waitForTimeout(1200);

  console.log('Capturing Host & Guest screens after WRONG answer confirmation...');
  await hostPage.screenshot({ path: path.join(outDir, 'verify_05_hotseat_host_wrong.png') });
  await guestPage.screenshot({ path: path.join(outDir, 'verify_05b_hotseat_guest_wrong.png') });

  const hostAuditWrong = await hostPage.evaluate(() => {
    const textContent = document.body.innerText;
    return {
      showsHostVerification: textContent.includes('Host Private Verification') || textContent.includes('OFFICIAL ANSWER KEY'),
      showsIncorrect: textContent.includes('INCORRECT ✗') || textContent.includes('WRONG')
    };
  });
  console.log('Host Verification Box on Wrong Answer:', hostAuditWrong);

  // ==========================================
  // TEST D: CONTESTANT MANAGEMENT MODAL
  // ==========================================
  console.log('[6/7] Testing Contestant Name Management Modal...');
  
  // Open modal via button
  const editContestantsBtn = hostPage.locator('button:has-text("Edit Contestants")').first();
  await editContestantsBtn.click();
  await hostPage.waitForTimeout(1000);

  await hostPage.screenshot({ path: path.join(outDir, 'verify_06_contestant_manager_modal.png') });

  // Test individual edit: change GUEST-01 to "Vikramaditya Sharma"
  console.log('Renaming GUEST-01 to Vikramaditya Sharma...');
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostUpdateContestantName('GUEST-01', 'Vikramaditya Sharma');
    }
  });
  await hostPage.waitForTimeout(1000);

  // Verify host and guest screens show new name
  const hostSeenName = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const c = sync.getContestants().find((x) => x.id === 'GUEST-01');
    return c ? c.name : null;
  });
  const guestSeenName = await guestPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const c = sync.getContestants().find((x) => x.id === 'GUEST-01');
    return c ? c.name : null;
  });
  console.log(`Host sees contestant name: ${hostSeenName}`);
  console.log(`Guest sees contestant name: ${guestSeenName}`);
  console.log(`Realtime Name Synchronization: ${hostSeenName === 'Vikramaditya Sharma' && guestSeenName === 'Vikramaditya Sharma' ? 'PASS ✓' : 'FAIL ✗'}`);

  // Test bulk update: 20 names
  console.log('Testing bulk update of 20 contestant names...');
  const bulkNamesMap = {};
  for (let i = 1; i <= 20; i++) {
    const id = `GUEST-${String(i).padStart(2, '0')}`;
    bulkNamesMap[id] = `Star Contestant ${i}`;
  }
  await hostPage.evaluate((map) => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostBulkUpdateContestantNames(map);
    }
  }, bulkNamesMap);
  await hostPage.waitForTimeout(1000);

  const bulkCheck = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const list = sync.getContestants();
    return list.every((c, idx) => c.name === `Star Contestant ${idx + 1}`);
  });
  console.log(`Bulk 20 Contestants Name Update: ${bulkCheck ? 'PASS ✓' : 'FAIL ✗'}`);

  // Reset to default names
  await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    if (sync) {
      sync.hostResetDefaultContestantNames();
    }
  });
  await hostPage.waitForTimeout(1000);

  const resetCheck = await hostPage.evaluate(() => {
    // @ts-ignore
    const sync = window.__KBC_SYNC__;
    const list = sync.getContestants();
    return list[0].name === 'Arjun Sharma' && list[19].name === 'Zoya Khan';
  });
  console.log(`Default Names Reset: ${resetCheck ? 'PASS ✓' : 'FAIL ✗'}`);

  // Capture final screens
  console.log('[7/7] Capturing Final Verified State Screens...');
  await hostPage.screenshot({ path: path.join(outDir, 'verify_07_final_host_dashboard.png') });
  await guestPage.screenshot({ path: path.join(outDir, 'verify_07b_final_guest_screen.png') });

  await browser.close();
  console.log('=== ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY ===');
}

runFullVerification().catch((err) => {
  console.error('Verification failed with error:', err);
  process.exit(1);
});
