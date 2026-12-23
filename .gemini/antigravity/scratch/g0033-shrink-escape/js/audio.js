/**
 * Lightweight Web Audio API synthesizer for crisp, zero-asset sound effects.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.12 }) {
    if (this.muted || !this.ctx) return;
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
    vol.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this.playTone({ freq: 260, endFreq: 520, duration: 0.11, type: 'triangle', gain: 0.1 });
  }

  shrink() {
    this.playTone({ freq: 580, endFreq: 240, duration: 0.14, type: 'sine', gain: 0.12 });
  }

  grow() {
    this.playTone({ freq: 240, endFreq: 580, duration: 0.14, type: 'sine', gain: 0.12 });
  }

  blocked() {
    this.playTone({ freq: 140, endFreq: 110, duration: 0.09, type: 'square', gain: 0.07 });
  }

  collect() {
    this.playTone({ freq: 660, endFreq: 990, duration: 0.14, type: 'sine', gain: 0.11 });
  }

  hit() {
    this.playTone({ freq: 180, endFreq: 55, duration: 0.22, type: 'sawtooth', gain: 0.12 });
  }

  portal() {
    this.playTone({ freq: 440, endFreq: 880, duration: 0.28, type: 'triangle', gain: 0.13 });
  }
}
