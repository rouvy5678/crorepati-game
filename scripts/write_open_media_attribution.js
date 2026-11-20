const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const users = [
  ['Subhas Chandra Bose', 12], ['Sardar Vallabhbhai Patel', 13],
  ['A. P. J. Abdul Kalam', 15], ['Kalpana Chawla', 16],
  ['Rabindranath Tagore', 19], ['Homi J. Bhabha', 20], ['C. V. Raman', 21],
  ['B. R. Ambedkar', 23], ['Mother Teresa', 24], ['Indira Gandhi', 25],
  ['Sarojini Naidu', 26], ['M. S. Subbulakshmi', 27], ['Ravi Shankar', 28],
  ['Bhimsen Joshi', 32], ['Sridevi', 39], ['Priyanka Chopra', 41],
  ['Deepika Padukone', 42], ['Vikram Sarabhai', 49],
];
const clean = (value = '') => value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const output = [];
  for (const [name, index] of users) {
    const filename = fs.readdirSync(path.join(root, 'public/assets/questions/images/people'))
      .find(file => Number(file.match(/person_(\d+)/)?.[1]) === index);
    if (!filename) continue;
    const params = new URLSearchParams({
      action: 'query', generator: 'search', gsrsearch: `"${name}" portrait`,
      gsrnamespace: '6', gsrlimit: '12', prop: 'imageinfo',
      iiprop: 'url|size|extmetadata', format: 'json',
    });
    const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
      headers: { 'User-Agent': 'QuizProjectMediaAttribution/1.0 (local educational quiz app)' },
    });
    if (!response.ok) throw new Error(`Commons metadata lookup failed (${response.status}) for ${name}`);
    const data = await response.json();
    const tokens = name.toLowerCase().replaceAll('.', '').split(/\s+/).filter(token => token.length > 2);
    const suffixTokens = tokens.slice(-2);
    const candidates = Object.values(data.query?.pages || {}).map(page => {
      const info = page.imageinfo?.[0];
      if (!info) return null;
      const title = page.title.toLowerCase();
      const meta = info.extmetadata || {};
      const license = clean(meta.LicenseShortName?.value || '');
      const ext = new URL(info.url).pathname.split('.').pop().toLowerCase();
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return null;
      if (!/^(cc by|cc0|pd|public domain)/i.test(license) || info.width < 300 || info.height < 300) return null;
      if (!suffixTokens.some(token => title.includes(token))) return null;
      if (['logo', 'poster', 'stamp', 'collage', 'group photo'].some(term => title.includes(term))) return null;
      const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 2 : 0), 0) + (title.includes('portrait') ? 2 : 0);
      return { page, info, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score || (b.info.width * b.info.height) - (a.info.width * a.info.height));
    const selected = candidates[0];
    if (!selected) {
      console.warn(`No licensed Commons source found for ${name}`);
      continue;
    }
    const meta = selected.info.extmetadata || {};
    const pageTitle = selected.page.title;
    output.push({
      type: 'visual', name, file: `/assets/questions/images/people/${filename}`,
      commons_file: pageTitle,
      source_url: `https://commons.wikimedia.org/wiki/${encodeURIComponent(pageTitle.replaceAll(' ', '_'))}`,
      license: clean(meta.LicenseShortName?.value || ''),
      artist: clean(meta.Artist?.value || ''), credit: clean(meta.Credit?.value || ''),
      attribution: clean(meta.Attribution?.value || ''),
      note: 'License, creator and source details were retrieved from the Commons file page.',
    });
    console.log(`${name}: ${pageTitle} • ${clean(meta.LicenseShortName?.value || '')}`);
    await sleep(1300);
  }
  fs.writeFileSync(path.join(root, 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'), JSON.stringify(output, null, 2) + '\n');
  console.log(`Wrote attribution metadata for ${output.length} open-licensed portraits.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
