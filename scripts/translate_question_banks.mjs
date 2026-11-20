import fs from 'node:fs/promises';
import path from 'node:path';

const banks = [
  { file: 'src/data/questions.json', collection: 'question' },
  { file: 'src/data/audioQuestions.json', collection: 'question' },
  { file: 'src/data/visualQuestions.json', collection: 'question' },
  { file: 'src/data/fffQuestions.json', collection: 'fff' },
];

const fieldsFor = (entry, collection) => collection === 'fff'
  ? [entry.question, ...['A', 'B', 'C', 'D'].map((key) => entry.items[key])]
  : [entry.question, ...['A', 'B', 'C', 'D'].map((key) => entry.options[key])];

async function translateGroup(entries, collection) {
  const source = entries.map((entry) => fieldsFor(entry, collection).join('\n')).join('\n\n');
  const url = new URL('https://translate.googleapis.com/translate_a/single');
  url.searchParams.set('client', 'gtx');
  url.searchParams.set('sl', 'en');
  url.searchParams.set('tl', 'hi');
  url.searchParams.set('dt', 't');
  url.searchParams.set('q', source);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`translation service returned ${response.status}`);
      const payload = await response.json();
      const translated = payload[0].map((segment) => segment[0]).join('').split(/\r?\n/).filter(Boolean);
      const expected = entries.length * 5;
      if (translated.length === expected) return translated;
      if (entries.length > 1) {
        const pieces = [];
        for (const entry of entries) pieces.push(...await translateGroup([entry], collection));
        return pieces;
      }
      throw new Error(`expected 5 translated lines, got ${translated.length}`);
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      await worker(items[index], index);
    }
  }));
}

for (const bank of banks) {
  const filePath = path.resolve(bank.file);
  const entries = JSON.parse(await fs.readFile(filePath, 'utf8'));
  const groups = [];
  for (let index = 0; index < entries.length; index += 6) groups.push(entries.slice(index, index + 6));
  const translations = new Array(groups.length);
  await runPool(groups, 3, async (group, index) => {
    translations[index] = await translateGroup(group, bank.collection);
  });

  let offset = 0;
  for (const entry of entries) {
    const values = translations.flat().slice(offset, offset + 5);
    offset += 5;
    if (bank.collection === 'fff') {
      if (!entry.question_hi) entry.question_hi = values[0];
      entry.items_hi = Object.fromEntries(['A', 'B', 'C', 'D'].map((key, index) => [key, values[index + 1]]));
    } else {
      if (!entry.question_hi) entry.question_hi = values[0];
      entry.options_hi = Object.fromEntries(['A', 'B', 'C', 'D'].map((key, index) => [key, values[index + 1]]));
    }
  }
  await fs.writeFile(filePath, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
  console.log(`${bank.file}: ${entries.length} records translated`);
}
