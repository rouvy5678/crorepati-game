// src/utils/audioManager.ts

export type SoundCue =
  | 'intro'
  | 'contestant_entry'
  | 'fff_start'
  | 'fff_winner'
  | 'question_reveal'
  | 'suspense_loop'
  | 'clock_tick'
  | 'answer_select'
  | 'answer_lock'
  | 'answer_reveal'
  | 'correct_answer'
  | 'wrong_answer'
  | 'fifty_fifty'
  | 'phone_dialing'
  | 'phone_ring'
  | 'prize_milestone'
  | 'final_winner';

interface SoundConfig {
  src: string;
  isLoop?: boolean;
  bus: 'bgm' | 'sfx';
  defaultVolume?: number;
}

const SOUND_MANIFEST: Record<SoundCue, SoundConfig> = {
  intro: { src: '/assets/audio/intro.mp3', bus: 'bgm', defaultVolume: 0.8 },
  contestant_entry: { src: '/assets/audio/contestant_entry.mp3', bus: 'sfx', defaultVolume: 0.85 },
  fff_start: { src: '/assets/audio/fff_start.wav', bus: 'sfx', defaultVolume: 0.9 },
  fff_winner: { src: '/assets/audio/fff_winner.wav', bus: 'sfx', defaultVolume: 0.9 },
  question_reveal: { src: '/assets/audio/question_reveal.wav', bus: 'sfx', defaultVolume: 0.95 },
  suspense_loop: { src: '/assets/audio/suspense_loop.mp3', isLoop: true, bus: 'bgm', defaultVolume: 0.5 },
  clock_tick: { src: '/assets/audio/clock_tick.mp3', isLoop: true, bus: 'sfx', defaultVolume: 0.75 },
  answer_select: { src: '/assets/audio/answer_select.wav', bus: 'sfx', defaultVolume: 0.7 },
  answer_lock: { src: '/assets/audio/answer_lock.wav', bus: 'sfx', defaultVolume: 0.9 },
  answer_reveal: { src: '/assets/audio/answer_reveal.wav', bus: 'sfx', defaultVolume: 0.85 },
  correct_answer: { src: '/assets/audio/correct_answer.mp3', bus: 'sfx', defaultVolume: 0.95 },
  wrong_answer: { src: '/assets/audio/wrong_answer.mp3', bus: 'sfx', defaultVolume: 0.95 },
  fifty_fifty: { src: '/assets/audio/fifty_fifty.wav', bus: 'sfx', defaultVolume: 0.85 },
  phone_dialing: { src: '/assets/audio/phone_dialing.wav', bus: 'sfx', defaultVolume: 0.75 },
  phone_ring: { src: '/assets/audio/phone_ring.wav', isLoop: true, bus: 'sfx', defaultVolume: 0.75 },
  prize_milestone: { src: '/assets/audio/prize_milestone.wav', bus: 'sfx', defaultVolume: 0.95 },
  final_winner: { src: '/assets/audio/final_winner.wav', bus: 'bgm', defaultVolume: 0.95 },
};

class AudioManagerService {
  private ctx: AudioContext | null = null;
  private audioBuffers: Map<SoundCue, AudioBuffer> = new Map();
  private activeSources: Map<SoundCue, AudioBufferSourceNode> = new Map();
  private htmlAudioFallback: Map<SoundCue, HTMLAudioElement> = new Map();

  private masterVolume = 1.0;
  private bgmVolume = 0.8;
  private sfxVolume = 0.9;
  private isMuted = false;
  private initialized = false;

  public init() {
    if (this.initialized || typeof window === 'undefined') return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    } catch (e) {
      console.warn('Web Audio API not supported, using HTML5 Audio fallback', e);
    }

    // Preload all sounds
    this.preloadAll();
    this.initialized = true;
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private async preloadAll() {
    for (const [cue, config] of Object.entries(SOUND_MANIFEST)) {
      const soundCue = cue as SoundCue;
      // Preload HTML5 Audio fallback
      try {
        const audio = new Audio();
        audio.src = config.src;
        audio.loop = !!config.isLoop;
        audio.preload = 'auto';
        this.htmlAudioFallback.set(soundCue, audio);
      } catch (e) {
        console.warn('Failed HTML5 audio preload', soundCue, e);
      }

      // Preload Web Audio Buffer if supported
      if (this.ctx) {
        try {
          const resp = await fetch(config.src);
          if (resp.ok) {
            const arrayBuffer = await resp.arrayBuffer();
            const decoded = await this.ctx.decodeAudioData(arrayBuffer);
            this.audioBuffers.set(soundCue, decoded);
          }
        } catch {
          // Fallback will handle playback
        }
      }
    }
  }

  public play(cue: SoundCue, loopOverride?: boolean) {
    if (this.isMuted) return;
    this.resume();

    const config = SOUND_MANIFEST[cue];
    if (!config) return;

    const shouldLoop = loopOverride !== undefined ? loopOverride : !!config.isLoop;
    const busVol = config.bus === 'bgm' ? this.bgmVolume : this.sfxVolume;
    const effectiveVol = (config.defaultVolume || 1.0) * busVol * this.masterVolume;

    // Try Web Audio API first for zero-latency instant triggering
    if (this.ctx && this.audioBuffers.has(cue)) {
      try {
        // Stop previous instance if already playing loop
        this.stop(cue);

        const source = this.ctx.createBufferSource();
        source.buffer = this.audioBuffers.get(cue)!;
        source.loop = shouldLoop;

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(effectiveVol, this.ctx.currentTime);

        source.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        source.start(0);
        this.activeSources.set(cue, source);

        source.onended = () => {
          if (this.activeSources.get(cue) === source) {
            this.activeSources.delete(cue);
          }
        };
        return;
      } catch (e) {
        console.warn('Web Audio playback error, falling back to HTML5 audio', e);
      }
    }

    // Fallback to HTML5 audio
    const htmlAudio = this.htmlAudioFallback.get(cue);
    if (htmlAudio) {
      try {
        htmlAudio.currentTime = 0;
        htmlAudio.volume = Math.max(0, Math.min(1, effectiveVol));
        htmlAudio.loop = shouldLoop;
        htmlAudio.play().catch(() => {});
      } catch (e) {
        console.warn('HTML5 audio play error', e);
      }
    }
  }

  public stop(cue: SoundCue) {
    // Stop Web Audio node
    const source = this.activeSources.get(cue);
    if (source) {
      try {
        source.stop();
        source.disconnect();
      } catch {}
      this.activeSources.delete(cue);
    }

    // Stop HTML5 audio
    const htmlAudio = this.htmlAudioFallback.get(cue);
    if (htmlAudio) {
      try {
        htmlAudio.pause();
        htmlAudio.currentTime = 0;
      } catch {}
    }
  }

  public stopAllBGM() {
    this.stop('intro');
    this.stop('suspense_loop');
    this.stop('clock_tick');
    this.stop('final_winner');
  }

  public stopAll() {
    for (const cue of Object.keys(SOUND_MANIFEST) as SoundCue[]) {
      this.stop(cue);
    }
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopAll();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }
}

export const audioManager = new AudioManagerService();
