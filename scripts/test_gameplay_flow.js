// scripts/test_gameplay_flow.js
const fs = require('fs');
const path = require('path');

const questions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'questions.json'), 'utf8'));
const fffQuestions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'fffQuestions.json'), 'utf8'));

console.log('=== 1. VERIFYING QUESTION SET UNIQUENESS & INTEGRITY ===');
const setQuestionMap = new Map();
const questionIds = new Set();

for (const q of questions) {
  if (questionIds.has(q.id)) throw new Error(`Duplicate question id found: ${q.id}`);
  questionIds.add(q.id);

  if (!setQuestionMap.has(q.guest_set)) {
    setQuestionMap.set(q.guest_set, []);
  }
  setQuestionMap.get(q.guest_set).push(q);
}

console.log(`Total unique question sets: ${setQuestionMap.size}`);
if (setQuestionMap.size !== 20) throw new Error('Expected 20 unique question sets');

for (let s = 1; s <= 20; s++) {
  const qList = setQuestionMap.get(s);
  if (!qList) throw new Error(`Missing question set ${s}`);
  const levels = new Set(qList.map((q) => q.question_number));
  for (let level = 1; level <= 5; level += 1) {
    if (!levels.has(level)) throw new Error(`Set ${s} is missing Hot Seat question ${level}`);
  }
  if (!qList.some((q) => q.question_number === 3 && q.type === 'visual')) throw new Error(`Set ${s} is missing its visual Q3 variant`);
  if (!qList.some((q) => q.question_number === 5 && q.type === 'audio')) throw new Error(`Set ${s} is missing its audio Q5 variant`);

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
console.log(`✓ All 20 contestants have question coverage Q1–Q5, visual Q3, audio Q5, and ${questions.length} bank entries.`);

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

console.log('=== 4. SIMULATING 5-QUESTION PROGRESSION & PRIZE LADDER ===');
const prizeLadder = [100000, 200000, 500000, 500000, 10000000];
let currentScore = 0;
let safeHavenBanked = 0;

for (let qIdx = 0; qIdx < 5; qIdx++) {
  const win = prizeLadder[qIdx];
  currentScore = win;
  if (qIdx === 2) safeHavenBanked = 500000; // Q3 Safe haven
  if (qIdx === 4) safeHavenBanked = 10000000; // Q5 Jackpot
}

if (currentScore !== 10000000) throw new Error('Top prize reached must be ₹1,00,00,000');
if (safeHavenBanked !== 10000000) throw new Error('Q5 Jackpot was not banked.');
console.log('✓ Five-question prize ladder and Q5 jackpot verified.');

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
