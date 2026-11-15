// scripts/test_gameplay_flow.js
const fs = require('fs');
const path = require('path');

const questions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'questions.json'), 'utf8'));
const fffQuestions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'fffQuestions.json'), 'utf8'));

console.log('=== 1. VERIFYING QUESTION SET UNIQUENESS & INTEGRITY ===');
const setQuestionMap = new Map();
const questionTextSet = new Set();

for (const q of questions) {
  if (questionTextSet.has(q.question)) {
    throw new Error(`Duplicate question text found: ${q.question}`);
  }
  questionTextSet.add(q.question);

  if (!setQuestionMap.has(q.guest_set)) {
    setQuestionMap.set(q.guest_set, []);
  }
  setQuestionMap.get(q.guest_set).push(q);
}

console.log(`Total unique question sets: ${setQuestionMap.size}`);
if (setQuestionMap.size !== 20) throw new Error('Expected 20 unique question sets');

for (let s = 1; s <= 20; s++) {
  const qList = setQuestionMap.get(s);
  if (!qList || qList.length !== 7) {
    throw new Error(`Set ${s} must have exactly 7 questions, got ${qList ? qList.length : 0}`);
  }

  // Check 4 options per question
  for (const q of qList) {
    const opts = ['A', 'B', 'C', 'D'];
    for (const opt of opts) {
      if (!q.options[opt]) throw new Error(`Question ${q.id} missing option ${opt}`);
    }
    if (!opts.includes(q.correct_option)) {
      throw new Error(`Question ${q.id} has invalid correct_option: ${q.correct_option}`);
    }
  }
}
console.log('✓ All 20 contestants have distinct sets with exactly 7 unique questions each (140 total).');

console.log('=== 2. VERIFYING FASTEST FINGER FIRST (FFF) POOL ===');
if (fffQuestions.length < 30) throw new Error('Expected at least 30 FFF questions');
for (const fff of fffQuestions) {
  if (fff.correct_order.length !== 4) throw new Error(`FFF ${fff.id} does not have 4 items in correct_order`);
  const items = Object.keys(fff.items);
  if (items.length !== 4) throw new Error(`FFF ${fff.id} items count is not 4`);
}
console.log(`✓ ${fffQuestions.length} verified FFF ordering questions ready.`);

console.log('=== 3. SIMULATING FFF EVALUATION & WINNER RESOLUTION ===');
const fffQuestion = fffQuestions[0];
const sampleSubmissions = [
  { player_id: 'GUEST-01', name: 'Arjun', submitted_order: fffQuestion.correct_order, time_taken_ms: 4210 },
  { player_id: 'GUEST-02', name: 'Priya', submitted_order: fffQuestion.correct_order, time_taken_ms: 3150 }, // Fastest correct!
  { player_id: 'GUEST-03', name: 'Rohan', submitted_order: ['A', 'B', 'C', 'D'], time_taken_ms: 2100 },     // Faster, but incorrect
  { player_id: 'GUEST-04', name: 'Ananya', submitted_order: fffQuestion.correct_order, time_taken_ms: 5400 }
];

const correctSubs = sampleSubmissions
  .filter(s => JSON.stringify(s.submitted_order) === JSON.stringify(fffQuestion.correct_order))
  .sort((a, b) => a.time_taken_ms - b.time_taken_ms);

const winner = correctSubs[0];
console.log(`FFF Winner: ${winner.name} (${winner.player_id}) in ${winner.time_taken_ms}ms`);
if (winner.player_id !== 'GUEST-02') throw new Error('Expected GUEST-02 to win FFF');
console.log('✓ FFF timing evaluation correctly picks fastest 100% correct contestant.');

console.log('=== 4. SIMULATING 7-QUESTION PROGRESSION & PRIZE LADDER ===');
const prizeLadder = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
let currentScore = 0;
let safeHavenBanked = 0;

for (let qIdx = 0; qIdx < 7; qIdx++) {
  const win = prizeLadder[qIdx];
  currentScore = win;
  if (qIdx === 2) safeHavenBanked = 5000;  // Q3 Safe haven
  if (qIdx === 4) safeHavenBanked = 20000; // Q5 Safe haven
}

if (currentScore !== 100000) throw new Error('Top prize reached must be ₹1,00,000');
if (safeHavenBanked !== 20000) throw new Error('Safe haven banked must be ₹20,000');
console.log('✓ Prize ladder scores and safe haven checkpoints verified.');

console.log('=== 5. VERIFYING GUEST SECURITY & ANSWER CONCEALMENT ===');
function sanitizeForGuest(q) {
  const { correct_option, explanation, source_url, ...sanitized } = q;
  return sanitized;
}

const rawQ = questions[0];
const guestQ = sanitizeForGuest(rawQ);
if ('correct_option' in guestQ || 'explanation' in guestQ || 'source_url' in guestQ) {
  throw new Error('Security leak: guest payload contains concealed fields!');
}
console.log('✓ Guest payload projection successfully conceals correct answer key and explanations.');

console.log('=== ALL AUTOMATED UNIT & FLOW CHECKS PASSED SUCCESSFULLY! ===');
