// scripts/generate_audio_assets.js
// Generates standard 16-bit 44.1kHz stereo PCM WAV sound effects for game cues

const fs = require('fs');
const path = require('path');

const audioDir = path.join(__dirname, '..', 'public', 'assets', 'audio');
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

function createWavHeader(dataLength, sampleRate = 44100, numChannels = 2) {
  const buffer = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20);  // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // BitsPerSample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataLength, 40);
  return buffer;
}

function writeWavFile(filename, sampleGenerator, durationSec, sampleRate = 44100) {
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataLength = numSamples * 4; // 16-bit stereo = 4 bytes per sample
  const dataBuffer = Buffer.alloc(dataLength);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const [left, right] = sampleGenerator(t, durationSec, i);
    const intLeft = Math.max(-32767, Math.min(32767, Math.floor(left * 32767)));
    const intRight = Math.max(-32767, Math.min(32767, Math.floor(right * 32767)));
    dataBuffer.writeInt16LE(intLeft, i * 4);
    dataBuffer.writeInt16LE(intRight, i * 4 + 2);
  }

  const header = createWavHeader(dataLength, sampleRate, 2);
  const fullWav = Buffer.concat([header, dataBuffer]);
  const destPath = path.join(audioDir, filename);
  fs.writeFileSync(destPath, fullWav);
  console.log(`Generated: ${filename} (${fullWav.length} bytes)`);
}

// 1. answer_select.wav: Tactile metallic high-tech click
writeWavFile('answer_select.wav', (t, dur) => {
  const env = Math.exp(-t * 40);
  const freq = 1200 - t * 400;
  const s = Math.sin(2 * Math.PI * freq * t) * 0.7 * env;
  const click = (Math.random() * 2 - 1) * 0.3 * Math.exp(-t * 90);
  return [s + click, s + click];
}, 0.15);

// 2. answer_lock.wav: Heavy dramatic lock thud & metallic clamp
writeWavFile('answer_lock.wav', (t, dur) => {
  const env1 = Math.exp(-t * 8);
  const bass = Math.sin(2 * Math.PI * (110 - t * 30) * t) * 0.9 * env1;
  const metallic = Math.sin(2 * Math.PI * 440 * t) * 0.4 * Math.exp(-t * 20);
  const sub = Math.sin(2 * Math.PI * 55 * t) * 0.8 * Math.exp(-t * 4);
  const mix = (bass + metallic + sub) * 0.8;
  return [mix, mix];
}, 0.8);

// 3. question_reveal.wav: Deep metallic impact / brass hit
writeWavFile('question_reveal.wav', (t, dur) => {
  const env = Math.exp(-t * 3.5);
  const sub = Math.sin(2 * Math.PI * 65 * t) * 0.8 * env;
  const impact = Math.sin(2 * Math.PI * 130 * t) * 0.6 * env;
  const shimmer = Math.sin(2 * Math.PI * 520 * t) * 0.3 * Math.exp(-t * 8);
  const noise = (Math.random() * 2 - 1) * 0.15 * Math.exp(-t * 15);
  const val = (sub + impact + shimmer + noise) * 0.85;
  return [val, val];
}, 1.6);

// 4. fff_start.wav: Rapid tension alert & ascending clock beeps
writeWavFile('fff_start.wav', (t, dur) => {
  const beat = (t % 0.25);
  const env = Math.exp(-beat * 25);
  const freq = 600 + Math.floor(t * 4) * 120;
  const s = Math.sin(2 * Math.PI * freq * t) * 0.7 * env;
  return [s, s];
}, 1.2);

// 5. fff_winner.wav: High-energy victory fanfare & applause swell
writeWavFile('fff_winner.wav', (t, dur) => {
  const env = Math.min(1, t * 4) * Math.max(0, 1 - t / dur);
  // Chord: C major triad + octave (261, 329, 392, 523 Hz)
  const brass = (
    Math.sin(2 * Math.PI * 261.63 * t) * 0.35 +
    Math.sin(2 * Math.PI * 329.63 * t) * 0.35 +
    Math.sin(2 * Math.PI * 392.00 * t) * 0.35 +
    Math.sin(2 * Math.PI * 523.25 * t) * 0.25
  ) * env;
  // Crowd applause noise
  const applause = (Math.random() * 2 - 1) * 0.25 * Math.min(1, t * 2) * Math.max(0, 1 - (t / dur) * 0.7);
  return [brass + applause, brass + applause];
}, 2.8);

// 6. fifty_fifty.wav: High-tech laser elimination whoosh
writeWavFile('fifty_fifty.wav', (t, dur) => {
  const freq = 1800 - t * 1400;
  const env = Math.exp(-t * 4.5);
  const s = Math.sin(2 * Math.PI * freq * t) * 0.8 * env;
  const resonance = Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.4 * env;
  return [s + resonance, s - resonance];
}, 0.9);

// 7. phone_dialing.wav: Dual-tone multi-frequency (DTMF) beeps
writeWavFile('phone_dialing.wav', (t, dur) => {
  const beepDur = 0.12;
  const gapDur = 0.08;
  const cycle = beepDur + gapDur;
  const currentT = t % cycle;
  if (currentT > beepDur) return [0, 0];
  const tones = [
    [697, 1209], // '1'
    [697, 1336], // '2'
    [770, 1336], // '5'
    [852, 1477], // '9'
    [941, 1336], // '0'
  ];
  const toneIndex = Math.min(tones.length - 1, Math.floor(t / cycle));
  const [f1, f2] = tones[toneIndex];
  const s = (Math.sin(2 * Math.PI * f1 * t) * 0.4 + Math.sin(2 * Math.PI * f2 * t) * 0.4);
  return [s, s];
}, 1.2);

// 8. phone_ring.wav: Standard telephone ring tone (440Hz + 480Hz)
writeWavFile('phone_ring.wav', (t, dur) => {
  const isRinging = (t % 3.0) < 1.2;
  if (!isRinging) return [0, 0];
  const s = (Math.sin(2 * Math.PI * 440 * t) * 0.35 + Math.sin(2 * Math.PI * 480 * t) * 0.35);
  return [s, s];
}, 3.0);

// 9. prize_milestone.wav: Triumphant brass fanfare
writeWavFile('prize_milestone.wav', (t, dur) => {
  const env = Math.min(1, t * 6) * Math.max(0, 1 - (t / dur) * 0.5);
  // Major chords progression: G -> C
  const chordT = t < 0.6 ? [196, 246.94, 293.66] : [261.63, 329.63, 392.0, 523.25];
  let s = 0;
  for (const f of chordT) {
    s += Math.sin(2 * Math.PI * f * t) * (0.8 / chordT.length);
  }
  return [s * env, s * env];
}, 2.4);

// 10. final_winner.wav: Grand orchestral victory finale
writeWavFile('final_winner.wav', (t, dur) => {
  const env = Math.min(1, t * 3) * Math.max(0, 1 - (t / dur) * 0.3);
  const f1 = 261.63; // C4
  const f2 = 329.63; // E4
  const f3 = 392.00; // G4
  const f4 = 523.25; // C5
  const brass = (
    Math.sin(2 * Math.PI * f1 * t) * 0.25 +
    Math.sin(2 * Math.PI * f2 * t) * 0.25 +
    Math.sin(2 * Math.PI * f3 * t) * 0.25 +
    Math.sin(2 * Math.PI * f4 * t) * 0.25
  ) * env;
  const timpani = Math.sin(2 * Math.PI * 75 * t) * 0.4 * Math.exp(-(t % 0.8) * 4);
  const applause = (Math.random() * 2 - 1) * 0.2 * Math.min(1, t * 2);
  const mix = (brass + timpani + applause) * 0.85;
  return [mix, mix];
}, 4.0);

// 11. answer_reveal.wav: Dramatic tension riser swell
writeWavFile('answer_reveal.wav', (t, dur) => {
  const progress = t / dur;
  const freq = 120 + progress * progress * 320;
  const env = Math.min(1, progress * 1.5);
  const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * (4 + progress * 8) * t);
  const s = Math.sin(2 * Math.PI * freq * t) * 0.7 * env * pulse;
  return [s, s];
}, 1.5);

console.log('All synthetic audio assets generated successfully!');
