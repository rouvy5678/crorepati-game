// scripts/update_secure_access_codes.js
const fs = require('fs');
const path = require('path');

const secureCodes = [
  'KB-KA54-ZYAZ', 'KB-S3KR-V4QN', 'KB-HZKK-BR8H', 'KB-YZYH-V3DY', 'KB-92PE-YTPJ',
  'KB-RE9S-BACX', 'KB-PJY3-4ZLL', 'KB-2LEB-EMKW', 'KB-KXW4-KT2D', 'KB-V87T-NBA5',
  'KB-UBBM-2JZ3', 'KB-X9U6-Q5VM', 'KB-S4S9-DPQC', 'KB-7TYU-JUJP', 'KB-3F63-AY6F',
  'KB-VJF3-AK5W', 'KB-TBPN-RPQC', 'KB-EMSM-7GMW', 'KB-GC5B-RC2A', 'KB-G98H-77QX'
];

const filePath = path.join(__dirname, '../src/data/initialContestants.ts');
let content = fs.readFileSync(filePath, 'utf8');

for (let i = 1; i <= 20; i++) {
  let oldCode;
  if (i <= 6) {
    oldCode = `KBC-10${i}`;
  } else if (i <= 12) {
    oldCode = `KBC-20${i - 6}`;
  } else if (i <= 16) {
    oldCode = `KBC-30${i - 12}`;
  } else {
    oldCode = `KBC-40${i - 16}`;
  }

  const target = `access_code: '${oldCode}'`;
  const replacement = `access_code: '${secureCodes[i - 1]}'`;
  content = content.replace(target, replacement);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('initialContestants.ts updated successfully with 20 secure access codes.');

// Parse the content directly to build passes
const lines = content.split('\n');
const passes = [];
let cur = {};
for (const line of lines) {
  const idM = line.match(/id:\s*'([^']+)'/);
  const nameM = line.match(/name:\s*'([^']+)'/);
  const codeM = line.match(/access_code:\s*'([^']+)'/);
  const grpM = line.match(/group:\s*(\d)/);
  if (idM) cur.id = idM[1];
  if (nameM) cur.name = nameM[1];
  if (codeM) cur.access_code = codeM[1];
  if (grpM) {
    cur.group = parseInt(grpM[1], 10);
    passes.push({ ...cur });
    cur = {};
  }
}

const privateDir = path.join(__dirname, '../private');
if (!fs.existsSync(privateDir)) fs.mkdirSync(privateDir, { recursive: true });
fs.writeFileSync(
  path.join(privateDir, 'CONTESTANT_ACCESS_PASSES.json'),
  JSON.stringify(passes, null, 2),
  'utf8'
);
console.log(`Saved ${passes.length} private contestant passes to private/CONTESTANT_ACCESS_PASSES.json`);
