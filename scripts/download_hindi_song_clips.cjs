const fs = require('node:fs');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const audioDir = path.join(ROOT, 'public/assets/questions/audio/song');
const privateDir = path.join(ROOT, 'private/media-downloads');
const outputManifest = path.join(ROOT, 'public/assets/HINDI_SONG_ATTRIBUTION.json');
const userAgent = 'CrorepatiQuiz/1.0 (Hindi song identification game)';

async function main() {
  const page = await fetch('https://abhishekchaudhary.com/ncs', { headers: { 'user-agent': userAgent } });
  if (!page.ok) throw new Error(`NCS catalog returned HTTP ${page.status}`);
  const html = await page.text();
  const blocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const graphs = blocks.map((match) => JSON.parse(match[1])).flatMap((data) => data['@graph'] || []);
  const playlist = graphs.find((entry) => entry['@type'] === 'MusicPlaylist' && entry.name === 'NCS Hindi/Urdu Royalty-Free Music');
  if (!playlist?.track?.length) throw new Error('Hindi/Urdu song playlist not found in official catalog metadata');

  const tracks = playlist.track.filter((track) => !/you wont see me anymore/i.test(track.name));
  if (tracks.length !== 30) throw new Error(`Expected 30 vocal Hindi/Urdu tracks after excluding the English song; found ${tracks.length}`);
  for (const track of tracks) {
    if (!track.license?.includes('creativecommons.org/licenses/by/4.0')) {
      throw new Error(`Track does not declare CC BY 4.0: ${track.name}`);
    }
    if (!track.associatedMedia?.contentUrl || !track.url) throw new Error(`Track metadata is incomplete: ${track.name}`);
  }

  fs.mkdirSync(audioDir, { recursive: true });
  fs.mkdirSync(privateDir, { recursive: true });
  const attribution = [];
  for (let offset = 0; offset < tracks.length; offset++) {
    const track = tracks[offset];
    const number = String(offset + 21).padStart(2, '0');
    const sourcePath = path.join(privateDir, `hindi_song_${number}.mp3`);
    const outputPath = path.join(audioDir, `song_clue_${number}.mp3`);
    const response = await fetch(track.associatedMedia.contentUrl, { headers: { 'user-agent': userAgent } });
    if (!response.ok || !response.body) throw new Error(`Download failed for ${track.name}: HTTP ${response.status}`);
    await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(sourcePath));
    if (fs.statSync(sourcePath).size < 100_000) throw new Error(`Downloaded audio is unexpectedly small: ${track.name}`);

    const clipStart = 45;
    execFileSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(clipStart), '-i', sourcePath,
      '-t', '12', '-vn', '-ac', '1', '-ar', '22050', '-b:a', '96k', outputPath,
    ], { stdio: 'pipe' });
    fs.unlinkSync(sourcePath);

    attribution.push({
      file: `/assets/questions/audio/song/song_clue_${number}.mp3`,
      title: track.name,
      artist: 'Abhishek Chaudhary',
      source_url: track.url,
      download_url: track.associatedMedia.contentUrl,
      license: 'CC BY 4.0',
      license_url: track.license,
      excerpt_start_seconds: clipStart,
      duration_seconds: 12,
      note: '12-second song excerpt. Credit: Abhishek Chaudhary, “' + track.name + '”, licensed under CC BY 4.0.',
    });
    console.log(`Downloaded and clipped ${number}: ${track.name}`);
  }
  fs.writeFileSync(outputManifest, JSON.stringify(attribution, null, 2) + '\n');
  console.log(`Replaced the 30 lesson clips with ${attribution.length} Hindi/Urdu song excerpts.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
