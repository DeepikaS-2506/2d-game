// Gentle procedural Web Audio synthesizer for Wildlife Rescue.
// Zero external audio assets; unlocked cleanly on first user interaction.

(function () {
  class RescueAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastStepAt = 0;

      try {
        const saved = localStorage.getItem('wildlife_rescue_muted');
        if (saved === '1') this.muted = true;
      } catch (_) {
        // Ignore storage errors in restricted environments.
      }
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem('wildlife_rescue_muted', this.muted ? '1' : '0');
      } catch (_) {}
      if (!this.muted) {
        this.playUiClick();
      }
      return this.muted;
    }

    tone(freq, startOffset, duration, type = 'sine', gainPeak = 0.08, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.025, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playUiClick() {
      this.tone(540, 0, 0.09, 'triangle', 0.07, 680);
    }

    playStep(surface = 'grass') {
      const nowMs = performance.now();
      if (nowMs - this.lastStepAt < 210) return;
      this.lastStepAt = nowMs;

      if (surface === 'bridge') {
        this.tone(210 + Math.random() * 25, 0, 0.06, 'triangle', 0.04, 150);
      } else if (surface === 'mud') {
        this.tone(180 + Math.random() * 35, 0, 0.08, 'sine', 0.035, 110);
      } else if (surface === 'path') {
        this.tone(290 + Math.random() * 35, 0, 0.045, 'triangle', 0.022, 220);
      } else {
        this.tone(240 + Math.random() * 30, 0, 0.045, 'sine', 0.018, 170);
      }
    }

    playWhistle() {
      // Friendly two-note ranger whistle
      this.tone(660, 0, 0.14, 'sine', 0.08, 880);
      this.tone(880, 0.12, 0.2, 'sine', 0.07, 1046);
    }

    playAnimalReply() {
      // Gentle chirpy reply slightly delayed
      this.tone(988, 0.34, 0.09, 'triangle', 0.055, 1175);
      this.tone(1175, 0.44, 0.12, 'triangle', 0.05, 1318);
    }

    playBerry() {
      this.tone(784, 0, 0.1, 'triangle', 0.07, 988);
      this.tone(1046, 0.07, 0.14, 'sine', 0.065, 1318);
    }

    playRescueTick(progress) {
      // Soft rising sparkle while healing
      const base = 420 + progress * 360;
      this.tone(base, 0, 0.08, 'sine', 0.032, base * 1.08);
    }

    playAnimalRescued() {
      // Warm ascending pentatonic chime
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, i * 0.075, 0.28, 'triangle', 0.075);
      });
    }

    playSanctuaryDeliver() {
      // Cozy chord sparkle when arriving at tent
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, i) => {
        this.tone(n, i * 0.06, 0.32, 'sine', 0.065);
      });
    }

    playWin() {
      const melody = [
        { f: 523.25, t: 0.0, d: 0.18 },
        { f: 659.25, t: 0.14, d: 0.18 },
        { f: 783.99, t: 0.28, d: 0.18 },
        { f: 1046.5, t: 0.42, d: 0.36 },
        { f: 783.99, t: 0.62, d: 0.16 },
        { f: 1046.5, t: 0.78, d: 0.5 },
      ];
      melody.forEach((note) => {
        this.tone(note.f, note.t, note.d, 'triangle', 0.085);
      });
      // Soft shimmer harmony
      this.tone(659.25, 0.78, 0.52, 'sine', 0.045);
      this.tone(523.25, 0.78, 0.52, 'sine', 0.04);
    }
  }

  window.RescueAudio = new RescueAudio();
})();
