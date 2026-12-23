/**
 * Lightweight Web Audio API synthesizer for SFX and ambient background music.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.muted = false;
    this.volume = 0.7;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.18;
        this.musicGain.connect(this.masterGain);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.muted;
  }

  startMusic() {
    this.init();
    if (this.musicTimer || !this.ctx) return;

    const notes = [220, 261.63, 329.63, 392.0, 329.63, 261.63, 246.94, 293.66];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = notes[this.musicStep % notes.length];
      this.musicStep += 1;

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.12, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }, 450);
  }

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.12 }) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(gain, now);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(vol);
    vol.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this.playTone({ freq: 260, endFreq: 520, duration: 0.11, type: 'triangle', gain: 0.12 });
  }

  shrink() {
    this.playTone({ freq: 580, endFreq: 240, duration: 0.14, type: 'sine', gain: 0.14 });
  }

  grow() {
    this.playTone({ freq: 240, endFreq: 580, duration: 0.14, type: 'sine', gain: 0.14 });
  }

  blocked() {
    this.playTone({ freq: 140, endFreq: 110, duration: 0.09, type: 'square', gain: 0.08 });
  }

  collect() {
    this.playTone({ freq: 660, endFreq: 990, duration: 0.14, type: 'sine', gain: 0.13 });
  }

  hit() {
    this.playTone({ freq: 180, endFreq: 55, duration: 0.22, type: 'sawtooth', gain: 0.14 });
  }

  portal() {
    this.playTone({ freq: 440, endFreq: 880, duration: 0.28, type: 'triangle', gain: 0.15 });
  }
}
