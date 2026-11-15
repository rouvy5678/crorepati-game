// scripts/verify_questions.js
const fs = require('fs');
const path = require('path');

const questions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'questions.json'), 'utf8'));
const fffQuestions = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'fffQuestions.json'), 'utf8'));

console.log(`Verifying Main Questions: ${questions.length}`);
if (questions.length !== 140) throw new Error(`Expected 140 questions, got ${questions.length}`);

const sets = {};
const uniqueText = new Set();
for (const q of questions) {
  if (uniqueText.has(q.question)) {
    throw new Error(`Duplicate question detected: "${q.question}"`);
  }
  uniqueText.add(q.question);
  sets[q.guest_set] = (sets[q.guest_set] || 0) + 1;
  if (!q.options.A || !q.options.B || !q.options.C || !q.options.D) {
    throw new Error(`Question ${q.id} missing options`);
  }
  if (!['A', 'B', 'C', 'D'].includes(q.correct_option)) {
    throw new Error(`Question ${q.id} invalid correct_option: ${q.correct_option}`);
  }
}

for (let i = 1; i <= 20; i++) {
  if (sets[i] !== 7) throw new Error(`Set ${i} does not have exactly 7 questions, has ${sets[i]}`);
}

console.log(`Verifying FFF Questions: ${fffQuestions.length}`);
if (fffQuestions.length !== 30) throw new Error(`Expected 30 FFF questions, got ${fffQuestions.length}`);

const uniqueFFF = new Set();
for (const fff of fffQuestions) {
  if (uniqueFFF.has(fff.question)) throw new Error(`Duplicate FFF: ${fff.question}`);
  uniqueFFF.add(fff.question);
  if (fff.correct_order.length !== 4) throw new Error(`FFF ${fff.id} invalid correct_order length`);
}

console.log("ALL QUESTION CHECKS PASSED: 140 distinct main questions (20 sets x 7) + 30 distinct FFF questions!");
