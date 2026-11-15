// scripts/test_timer_counter.js
const { syncEngine } = require('../src/utils/syncEngine');

async function testTimer() {
  console.log('=== TESTING TIMER COUNTER SYSTEM ===');

  // Test 1: Start FFF Timer (30s)
  console.log('1. Starting FFF Timer (30s)...');
  syncEngine.hostStartFFF();
  let state = syncEngine.getState();
  console.log(`Initial FFF timer_seconds: ${state.timer_seconds}, timer_active: ${state.timer_active}`);
  if (state.timer_seconds !== 30 || !state.timer_active) {
    throw new Error('FFF Timer failed to initialize at 30s');
  }

  // Wait 2.2 seconds and verify it counts down
  await new Promise((r) => setTimeout(r, 2200));
  state = syncEngine.getState();
  console.log(`After 2.2s, FFF timer_seconds: ${state.timer_seconds}`);
  if (state.timer_seconds >= 30) {
    throw new Error(`Timer did not decrement: ${state.timer_seconds}`);
  }
  console.log('✓ FFF Timer is actively ticking down!');

  // Test 2: Lock FFF Timer
  console.log('2. Locking FFF Timer...');
  syncEngine.hostLockFFF();
  state = syncEngine.getState();
  console.log(`Locked FFF timer_active: ${state.timer_active}`);
  if (state.timer_active) {
    throw new Error('Timer remained active after lock');
  }
  console.log('✓ FFF Timer successfully stopped upon lock!');

  // Test 3: Hot Seat Question Timer (45s)
  console.log('3. Starting Hot Seat Question Timer (45s)...');
  syncEngine.hostBringToHotSeat('GUEST-01');
  syncEngine.hostShowQuestion();
  state = syncEngine.getState();
  console.log(`Initial Question timer_seconds: ${state.timer_seconds}, timer_active: ${state.timer_active}`);
  if (state.timer_seconds !== 45 || !state.timer_active) {
    throw new Error('Hot Seat Timer failed to initialize at 45s');
  }

  // Wait 2.2 seconds and verify it counts down
  await new Promise((r) => setTimeout(r, 2200));
  state = syncEngine.getState();
  console.log(`After 2.2s, Hot Seat timer_seconds: ${state.timer_seconds}`);
  if (state.timer_seconds >= 45) {
    throw new Error(`Hot Seat Timer did not decrement: ${state.timer_seconds}`);
  }
  console.log('✓ Hot Seat Timer is actively ticking down!');

  // Test 4: Pause and Resume Timer
  console.log('4. Pausing Timer...');
  syncEngine.hostToggleTimer();
  state = syncEngine.getState();
  const pausedSec = state.timer_seconds;
  console.log(`Paused at: ${pausedSec}s, active: ${state.timer_active}`);
  await new Promise((r) => setTimeout(r, 1200));
  state = syncEngine.getState();
  if (state.timer_seconds !== pausedSec) {
    throw new Error(`Timer moved while paused: was ${pausedSec}, now ${state.timer_seconds}`);
  }
  console.log('✓ Timer remained frozen while paused!');

  console.log('5. Resuming Timer...');
  syncEngine.hostToggleTimer();
  await new Promise((r) => setTimeout(r, 1500));
  state = syncEngine.getState();
  console.log(`Resumed timer_seconds: ${state.timer_seconds}`);
  if (state.timer_seconds >= pausedSec) {
    throw new Error('Timer did not resume ticking');
  }
  console.log('✓ Timer successfully resumed ticking!');

  // Clean up
  syncEngine.hostResetGame();
  console.log('=== ALL TIMER COUNTER TESTS PASSED SUCCESSFULLY! ===');
  process.exit(0);
}

testTimer().catch((err) => {
  console.error('Timer test error:', err);
  process.exit(1);
});
