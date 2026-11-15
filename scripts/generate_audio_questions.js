// scripts/generate_audio_questions.js
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio', 'questions');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const SAMPLE_RATE = 44100;

function createWavBuffer(sampleRate, samples) {
  const numChannels = 1;
  const bytesPerSample = 2; // 16-bit
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // subchunk1 size
  buffer.writeUInt16LE(1, 20);  // PCM format
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // bits per sample

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    // Clamp to [-1, 1]
    let s = Math.max(-1, Math.min(1, samples[i]));
    let val = s < 0 ? s * 0x8000 : s * 0x7fff;
    buffer.writeInt16LE(Math.floor(val), 44 + i * 2);
  }

  return buffer;
}

// Synthesis generators for 20 distinct Indian songs & funny audios
const generators = {
  // 1. Sitar: Plucked string with meend glides and sympathetic resonances
  aud_q01: (duration = 4.0) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Notes: C4, D4, E4, G4, C5
    const notes = [
      { f: 261.63, start: 0.0, dur: 0.8 },
      { f: 293.66, start: 0.7, dur: 0.7 },
      { f: 329.63, start: 1.3, dur: 0.9, glide: 349.23 },
      { f: 392.00, start: 2.1, dur: 0.9 },
      { f: 523.25, start: 2.9, dur: 1.1 }
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const progress = t / note.dur;
        const env = Math.exp(-progress * 4.5);
        let freq = note.f;
        if (note.glide) {
          freq = note.f + (note.glide - note.f) * Math.sin(progress * Math.PI * 0.5);
        }
        // Plucked harmonics + sympathetic resonance
        let val = Math.sin(2 * Math.PI * freq * t) * 0.6
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.35
                + Math.sin(2 * Math.PI * freq * 3 * t) * 0.2
                + Math.sin(2 * Math.PI * freq * 4 * t) * 0.15
                + Math.sin(2 * Math.PI * 261.63 * 2 * t) * 0.08; // sympathetic
        // Mizrab click at attack
        if (t < 0.02) {
          val += (Math.random() * 2 - 1) * 0.3 * (1 - t / 0.02);
        }
        samples[i] += val * env * 0.55;
      }
    }
    return samples;
  },

  // 2. Flute / Bansuri: Warm breathy airy tone in Raag Yaman with vibrato
  aud_q02: (duration = 4.2) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const notes = [
      { f: 246.94, start: 0.0, dur: 0.9 }, // Ni
      { f: 293.66, start: 0.8, dur: 0.9 }, // Re
      { f: 329.63, start: 1.6, dur: 1.0 }, // Ga
      { f: 369.99, start: 2.5, dur: 1.0 }, // Ma# (Teevra Ma)
      { f: 392.00, start: 3.3, dur: 0.9 }  // Pa
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin(Math.min(1, t / 0.15) * Math.PI * 0.5) * Math.min(1, (note.dur - t) / 0.15);
        const vibrato = 1 + 0.015 * Math.sin(2 * Math.PI * 5.2 * t);
        const freq = note.f * vibrato;
        // Pure breath + gentle harmonics
        let val = Math.sin(2 * Math.PI * freq * t) * 0.7
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.18
                + Math.sin(2 * Math.PI * freq * 3 * t) * 0.08
                + (Math.random() * 2 - 1) * 0.05; // breath noise
        samples[i] += val * env * 0.5;
      }
    }
    return samples;
  },

  // 3. Shehnai: Nasal double-reed celebratory festive melody
  aud_q03: (duration = 3.8) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const notes = [
      { f: 392.00, start: 0.0, dur: 0.6 },
      { f: 440.00, start: 0.5, dur: 0.6 },
      { f: 493.88, start: 1.0, dur: 0.7 },
      { f: 523.25, start: 1.6, dur: 0.9 },
      { f: 493.88, start: 2.4, dur: 0.6 },
      { f: 587.33, start: 2.9, dur: 0.9 }
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.min(1, t / 0.08) * Math.min(1, (note.dur - t) / 0.1);
        const vibrato = 1 + 0.025 * Math.sin(2 * Math.PI * 6.5 * t);
        const freq = note.f * vibrato;
        // Nasal odd & even rich harmonics
        let val = Math.sin(2 * Math.PI * freq * t) * 0.4
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.35
                + Math.sin(2 * Math.PI * freq * 3 * t) * 0.3
                + Math.sin(2 * Math.PI * freq * 4 * t) * 0.2
                + Math.sin(2 * Math.PI * freq * 5 * t) * 0.15;
        samples[i] += val * env * 0.5;
      }
    }
    return samples;
  },

  // 4. Santoor: Kashmiri hammered dulcimer tremolo arpeggio
  aud_q04: (duration = 4.0) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const pitches = [329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];
    // Rapid striking pattern
    for (let s = 0; s < 22; s++) {
      const strikeTime = s * 0.18;
      const pitch = pitches[s % pitches.length];
      const startIdx = Math.floor(strikeTime * SAMPLE_RATE);
      const dur = 0.5;
      const endIdx = Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.exp(-t * 6.0);
        let val = Math.sin(2 * Math.PI * pitch * t) * 0.5
                + Math.sin(2 * Math.PI * pitch * 2.02 * t) * 0.35 // slight inharmonicity
                + Math.sin(2 * Math.PI * pitch * 3.01 * t) * 0.2;
        if (t < 0.008) val += (Math.random() * 2 - 1) * 0.4; // hammer strike
        samples[i] += val * env * 0.45;
      }
    }
    return samples;
  },

  // 5. Sarod: Fretless deep metal slide and plucking in Raag Darbari
  aud_q05: (duration = 4.0) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const notes = [
      { f: 196.00, start: 0.0, dur: 1.0, glide: 174.61 }, // G3 down to F3
      { f: 164.81, start: 0.9, dur: 1.1, glide: 196.00 }, // E3 to G3
      { f: 220.00, start: 1.9, dur: 1.0, glide: 246.94 }, // A3 to B3
      { f: 261.63, start: 2.8, dur: 1.2 }                 // C4
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const p = t / note.dur;
        const env = Math.exp(-p * 3.5);
        let freq = note.f;
        if (note.glide) freq = note.f + (note.glide - note.f) * (1 - Math.cos(p * Math.PI * 0.5));
        let val = Math.sin(2 * Math.PI * freq * t) * 0.65
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.3
                + Math.sin(2 * Math.PI * freq * 3 * t) * 0.15;
        samples[i] += val * env * 0.55;
      }
    }
    return samples;
  },

  // 6. Veena / Saraswati Veena: Deep gamaka oscillations and resonant drone
  aud_q06: (duration = 4.2) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const notes = [
      { f: 220.00, start: 0.0, dur: 1.1, gamaka: 12 },
      { f: 246.94, start: 1.0, dur: 1.0, gamaka: 15 },
      { f: 277.18, start: 1.9, dur: 1.1, gamaka: 18 },
      { f: 329.63, start: 2.9, dur: 1.3, gamaka: 8 }
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.exp(-t * 2.8);
        const gamaka = note.gamaka ? Math.sin(2 * Math.PI * 4.0 * t) * note.gamaka : 0;
        const freq = note.f + gamaka;
        let val = Math.sin(2 * Math.PI * freq * t) * 0.6
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.35
                + Math.sin(2 * Math.PI * 110 * t) * 0.12; // deep drone string
        samples[i] += val * env * 0.55;
      }
    }
    return samples;
  },

  // 7. Harmonium: Dual-reed pump organ with rich chordal cadence
  aud_q07: (duration = 4.0) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Chords: Sa-Pa, then Re-Dha, then Sa-Ga-Pa
    const chords = [
      { freqs: [261.63, 392.00], start: 0.0, dur: 1.2 },
      { freqs: [277.18, 415.30], start: 1.1, dur: 1.2 },
      { freqs: [261.63, 329.63, 392.00, 523.25], start: 2.2, dur: 1.8 }
    ];
    for (const ch of chords) {
      const startIdx = Math.floor(ch.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((ch.start + ch.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.min(1, t / 0.1) * Math.min(1, (ch.dur - t) / 0.2);
        let val = 0;
        for (const f of ch.freqs) {
          // Organ reed: odd harmonics square-ish
          val += Math.sin(2 * Math.PI * f * t) * 0.25
               + Math.sin(2 * Math.PI * f * 2 * t) * 0.15
               + Math.sin(2 * Math.PI * f * 3 * t) * 0.1
               + Math.sin(2 * Math.PI * (f + 0.8) * t) * 0.08; // dual reed detune
        }
        samples[i] += val * env * 0.45;
      }
    }
    return samples;
  },

  // 8. Tabla: Teental bol pattern with resonant bayan bass modulation
  aud_q08: (duration = 4.0) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Sequence of bols: Dha (both), Dhin, Dhin, Dha, Ge (bayan), Na (dayan)
    const bols = [
      { t: 0.0, bayan: true, dayan: true },
      { t: 0.45, bayan: true, dayan: false },
      { t: 0.9, bayan: true, dayan: false },
      { t: 1.35, bayan: true, dayan: true },
      { t: 1.8, bayan: true, dayan: true },
      { t: 2.25, bayan: false, dayan: true },
      { t: 2.7, bayan: true, dayan: true },
      { t: 3.15, bayan: true, dayan: false },
      { t: 3.6, bayan: true, dayan: true }
    ];
    for (const b of bols) {
      const startIdx = Math.floor(b.t * SAMPLE_RATE);
      const dur = 0.4;
      const endIdx = Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        let val = 0;
        if (b.bayan) {
          // Bayan bass pitch sweep 120 -> 75 Hz
          const bf = 75 + 45 * Math.exp(-t * 12);
          val += Math.sin(2 * Math.PI * bf * t) * Math.exp(-t * 8) * 0.7;
        }
        if (b.dayan) {
          // Dayan resonant bell-like ping at 330 Hz and 880 Hz
          val += Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 14) * 0.45
               + Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 20) * 0.3;
        }
        samples[i] += val * 0.6;
      }
    }
    return samples;
  },

  // 9. Dholak: Folk Bhangra beat pattern with snappy treble slap and deep boom
  aud_q09: (duration = 3.8) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    for (let beat = 0; beat < 16; beat++) {
      const t0 = beat * 0.22;
      const startIdx = Math.floor(t0 * SAMPLE_RATE);
      const isBass = beat % 2 === 0;
      const isSlap = beat % 2 === 1 || beat % 4 === 2;
      const endIdx = Math.min(totalSamples, startIdx + Math.floor(0.2 * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        let val = 0;
        if (isBass) {
          val += Math.sin(2 * Math.PI * 85 * t) * Math.exp(-t * 15) * 0.7;
        }
        if (isSlap) {
          val += (Math.random() * 2 - 1) * Math.exp(-t * 40) * 0.5
               + Math.sin(2 * Math.PI * 450 * t) * Math.exp(-t * 25) * 0.3;
        }
        samples[i] += val * 0.55;
      }
    }
    return samples;
  },

  // 10. Ravanahatha: Bowed Rajasthani folk fiddle with characteristic buzz
  aud_q10: (duration = 4.2) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const notes = [
      { f: 293.66, start: 0.0, dur: 1.0 },
      { f: 329.63, start: 0.9, dur: 0.9 },
      { f: 369.99, start: 1.7, dur: 1.0 },
      { f: 440.00, start: 2.6, dur: 1.5 }
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.min(1, t / 0.1) * Math.min(1, (note.dur - t) / 0.15);
        const vibrato = 1 + 0.02 * Math.sin(2 * Math.PI * 5.5 * t);
        const freq = note.f * vibrato;
        // Sawtooth-like bowed rasp
        let val = 0;
        for (let h = 1; h <= 8; h++) {
          val += (Math.sin(2 * Math.PI * freq * h * t) / h) * 0.35;
        }
        // Sympathetic jingle bell sound
        val += Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-((t * 6) % 1) * 8) * 0.08;
        samples[i] += val * env * 0.5;
      }
    }
    return samples;
  },

  // 11. Funny Audio: "Dhamaka Comic Laugh" (Ha-Ha-Ha chuckle pulse)
  aud_q11: (duration = 3.6) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Chuckles in rising then falling rhythm
    const chuckles = [0.0, 0.28, 0.55, 0.82, 1.15, 1.45, 1.8, 2.15, 2.55, 2.95];
    const freqs = [380, 410, 440, 470, 510, 480, 440, 400, 360, 320];
    for (let c = 0; c < chuckles.length; c++) {
      const t0 = chuckles[c];
      const startIdx = Math.floor(t0 * SAMPLE_RATE);
      const f0 = freqs[c];
      const dur = 0.22;
      const endIdx = Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / dur) * Math.PI);
        // Formant vowel "Ha / Ho"
        let val = Math.sin(2 * Math.PI * f0 * t) * 0.5
                + Math.sin(2 * Math.PI * f0 * 2.2 * t) * 0.35
                + Math.sin(2 * Math.PI * 1200 * t) * 0.15;
        samples[i] += val * env * 0.6;
      }
    }
    return samples;
  },

  // 12. Funny Audio: "Vintage Spring Boing & Pratfall Slide"
  aud_q12: (duration = 3.5) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Part A: Spring Boing (0 - 1.5s)
    const boingEnd = Math.floor(1.5 * SAMPLE_RATE);
    for (let i = 0; i < boingEnd; i++) {
      const t = i / SAMPLE_RATE;
      // Frequency modulation with rapid spring bounce
      const mod = 120 * Math.sin(2 * Math.PI * 18 * t) * Math.exp(-t * 2.5);
      const f = 280 + mod;
      const env = Math.exp(-t * 2.0);
      samples[i] += Math.sin(2 * Math.PI * f * t) * env * 0.7;
    }
    // Part B: Cartoon Slide Whistle Drop (1.6 - 3.4s)
    const slideStart = Math.floor(1.6 * SAMPLE_RATE);
    const slideEnd = Math.floor(3.4 * SAMPLE_RATE);
    for (let i = slideStart; i < slideEnd; i++) {
      const t = (i - slideStart) / SAMPLE_RATE;
      const f = 900 * Math.exp(-t * 0.9) + 80; // drops 900 -> 150 Hz
      const env = Math.sin((t / 1.8) * Math.PI);
      samples[i] += Math.sin(2 * Math.PI * f * t) * env * 0.6;
    }
    return samples;
  },

  // 13. Funny Audio: "Cartoon Quack & Chatter"
  aud_q13: (duration = 3.4) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const quacks = [0.1, 0.45, 0.75, 1.2, 1.5, 1.75, 2.3, 2.6, 2.85];
    for (let q = 0; q < quacks.length; q++) {
      const t0 = quacks[q];
      const startIdx = Math.floor(t0 * SAMPLE_RATE);
      const dur = 0.22;
      const endIdx = Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / dur) * Math.PI);
        const f = 240 + 60 * Math.sin(t * 30);
        // Nasal square-ish wave
        let val = (Math.sin(2 * Math.PI * f * t) > 0 ? 0.4 : -0.4)
                + Math.sin(2 * Math.PI * 650 * t) * 0.3
                + Math.sin(2 * Math.PI * 1400 * t) * 0.2;
        samples[i] += val * env * 0.55;
      }
    }
    return samples;
  },

  // 14. Funny Audio: "Bollywood Dramatic Gulp & Comic Hiccup"
  aud_q14: (duration = 3.6) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Tension drone (0 - 1.8s)
    const tensionEnd = Math.floor(1.8 * SAMPLE_RATE);
    for (let i = 0; i < tensionEnd; i++) {
      const t = i / SAMPLE_RATE;
      const f = 110 + 40 * (t / 1.8);
      const env = t / 1.8;
      samples[i] += Math.sin(2 * Math.PI * f * t) * env * 0.4;
    }
    // Gulp (1.9 - 2.5s): sweeping low bubble
    const gulpStart = Math.floor(1.9 * SAMPLE_RATE);
    for (let i = gulpStart; i < gulpStart + Math.floor(0.4 * SAMPLE_RATE); i++) {
      const t = (i - gulpStart) / SAMPLE_RATE;
      const f = 280 * Math.exp(-t * 8) + 80;
      samples[i] += Math.sin(2 * Math.PI * f * t) * Math.sin(t / 0.4 * Math.PI) * 0.8;
    }
    // High squeak (2.6 - 3.4s)
    const squeakStart = Math.floor(2.6 * SAMPLE_RATE);
    for (let i = squeakStart; i < Math.min(totalSamples, squeakStart + Math.floor(0.6 * SAMPLE_RATE)); i++) {
      const t = (i - squeakStart) / SAMPLE_RATE;
      const f = 850 + 200 * Math.sin(2 * Math.PI * 12 * t);
      samples[i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 5) * 0.5;
    }
    return samples;
  },

  // 15. Funny Audio: "Comic Sneezing Fit (Ah-Ah-CHOO!)"
  aud_q15: (duration = 3.5) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Ah... ah... ah... (0.2, 0.8, 1.4s)
    const breaths = [0.2, 0.7, 1.2];
    for (const b of breaths) {
      const startIdx = Math.floor(b * SAMPLE_RATE);
      for (let i = startIdx; i < startIdx + Math.floor(0.25 * SAMPLE_RATE); i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / 0.25) * Math.PI);
        const f = 450 + 100 * t;
        samples[i] += (Math.sin(2 * Math.PI * f * t) * 0.3 + (Math.random() * 2 - 1) * 0.15) * env;
      }
    }
    // Big CHOO! at 1.8s
    const chooStart = Math.floor(1.8 * SAMPLE_RATE);
    for (let i = chooStart; i < Math.min(totalSamples, chooStart + Math.floor(0.8 * SAMPLE_RATE)); i++) {
      const t = (i - chooStart) / SAMPLE_RATE;
      const env = Math.exp(-t * 6);
      const blast = (Math.random() * 2 - 1) * 0.6 + Math.sin(2 * Math.PI * 220 * t) * 0.3;
      samples[i] += blast * env;
    }
    // Sheepish whistle at 2.7s
    const whStart = Math.floor(2.7 * SAMPLE_RATE);
    for (let i = whStart; i < Math.min(totalSamples, whStart + Math.floor(0.7 * SAMPLE_RATE)); i++) {
      const t = (i - whStart) / SAMPLE_RATE;
      const f = 1200 + 300 * Math.sin(t * 8);
      samples[i] += Math.sin(2 * Math.PI * f * t) * Math.sin((t / 0.7) * Math.PI) * 0.4;
    }
    return samples;
  },

  // 16. Funny Audio: "Goofy Robot Malfunction & Glitch"
  aud_q16: (duration = 3.6) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      const t = i / SAMPLE_RATE;
      const lfo = Math.sin(2 * Math.PI * 8 * t);
      const carrier = 440 + 200 * lfo;
      const glitch = ((i % 1200) < 300) ? 0.3 : 0;
      let val = Math.sin(2 * Math.PI * carrier * t) * 0.4
              + Math.sin(2 * Math.PI * (carrier * 1.5) * t) * 0.25
              + glitch * (Math.random() * 2 - 1);
      // Descending power down at end
      if (t > 2.5) {
        val *= Math.exp(-(t - 2.5) * 3);
      }
      samples[i] = val * 0.55;
    }
    return samples;
  },

  // 17. Funny Audio: "The Midnight Hiccup Chorus"
  aud_q17: (duration = 3.8) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const hiccups = [0.2, 0.7, 1.1, 1.7, 2.2, 2.6, 3.1];
    for (let h = 0; h < hiccups.length; h++) {
      const t0 = hiccups[h];
      const startIdx = Math.floor(t0 * SAMPLE_RATE);
      const f = 320 + (h % 3) * 120;
      const dur = 0.16;
      for (let i = startIdx; i < Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE)); i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / dur) * Math.PI);
        const pitchGlide = f + 250 * (t / dur);
        samples[i] += Math.sin(2 * Math.PI * pitchGlide * t) * env * 0.65;
      }
    }
    return samples;
  },

  // 18. Funny Audio: "Sad Trombone (Wah-Wah-Wah-Waaah)"
  aud_q18: (duration = 4.2) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // 4 notes: Eb4 (311.13), D4 (293.66), Db4 (277.18), C4 (261.63 with long slide to 220)
    const notes = [
      { f: 311.13, start: 0.1, dur: 0.7 },
      { f: 293.66, start: 0.9, dur: 0.7 },
      { f: 277.18, start: 1.7, dur: 0.7 },
      { f: 261.63, start: 2.5, dur: 1.6, drop: 200 }
    ];
    for (const note of notes) {
      const startIdx = Math.floor(note.start * SAMPLE_RATE);
      const endIdx = Math.min(totalSamples, Math.floor((note.start + note.dur) * SAMPLE_RATE));
      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.min(1, t / 0.08) * Math.min(1, (note.dur - t) / 0.15);
        let freq = note.f;
        if (note.drop) {
          freq = note.f - (note.f - note.drop) * Math.min(1, t / note.dur);
        }
        // Wah mute effect (amplitude & harmonic modulation)
        const wah = 1 + 0.3 * Math.sin(2 * Math.PI * 4 * t);
        let val = Math.sin(2 * Math.PI * freq * t) * 0.5
                + Math.sin(2 * Math.PI * freq * 2 * t) * 0.3 * wah
                + Math.sin(2 * Math.PI * freq * 3 * t) * 0.15;
        samples[i] += val * env * 0.55;
      }
    }
    return samples;
  },

  // 19. Funny Audio: "Cheeky Slide Whistle & Vintage Bulb Horn (Ahooga!)"
  aud_q19: (duration = 3.6) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    // Part A: High rising slide whistle (0.2 - 1.4s)
    const whStart = Math.floor(0.2 * SAMPLE_RATE);
    const whEnd = Math.floor(1.4 * SAMPLE_RATE);
    for (let i = whStart; i < whEnd; i++) {
      const t = (i - whStart) / SAMPLE_RATE;
      const f = 400 + 800 * (t / 1.2);
      const env = Math.sin((t / 1.2) * Math.PI);
      samples[i] += Math.sin(2 * Math.PI * f * t) * env * 0.55;
    }
    // Part B: Double Honk (1.7s & 2.4s)
    const honks = [1.7, 2.3];
    for (const h of honks) {
      const startIdx = Math.floor(h * SAMPLE_RATE);
      const dur = 0.35;
      for (let i = startIdx; i < Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE)); i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / dur) * Math.PI);
        // Dual tone bulb horn (220 Hz + 277 Hz)
        const val = Math.sin(2 * Math.PI * 220 * t) * 0.4
                  + Math.sin(2 * Math.PI * 277 * t) * 0.4
                  + Math.sin(2 * Math.PI * 440 * t) * 0.2;
        samples[i] += val * env * 0.6;
      }
    }
    return samples;
  },

  // 20. Funny Audio: "Crazy Barnyard Laugh & Cluck"
  aud_q20: (duration = 3.6) => {
    const totalSamples = Math.floor(SAMPLE_RATE * duration);
    const samples = new Float32Array(totalSamples);
    const clucks = [0.1, 0.35, 0.6, 0.95, 1.2, 1.45, 1.8, 2.1, 2.4, 2.8, 3.1];
    for (let c = 0; c < clucks.length; c++) {
      const t0 = clucks[c];
      const startIdx = Math.floor(t0 * SAMPLE_RATE);
      const dur = 0.18;
      const f = (c % 2 === 0) ? 550 : 700;
      for (let i = startIdx; i < Math.min(totalSamples, startIdx + Math.floor(dur * SAMPLE_RATE)); i++) {
        const t = (i - startIdx) / SAMPLE_RATE;
        const env = Math.sin((t / dur) * Math.PI);
        const pitch = f - 150 * (t / dur);
        let val = Math.sin(2 * Math.PI * pitch * t) * 0.5
                + Math.sin(2 * Math.PI * pitch * 2 * t) * 0.3;
        samples[i] += val * env * 0.6;
      }
    }
    return samples;
  }
};

console.log('Generating 20 procedural audio clips...');
for (let i = 1; i <= 20; i++) {
  const pad = i < 10 ? `0${i}` : `${i}`;
  const key = `aud_q${pad}`;
  const gen = generators[key];
  if (!gen) {
    console.error(`Missing generator for ${key}`);
    continue;
  }
  const samples = gen();
  const wavBuf = createWavBuffer(SAMPLE_RATE, samples);
  const outPath = path.join(OUTPUT_DIR, `${key}.wav`);
  fs.writeFileSync(outPath, wavBuf);
  console.log(`✓ Generated ${key}.wav (${wavBuf.length} bytes)`);
}
console.log('All 20 audio clips successfully generated!');
