class SoundController {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public volume = 0.6;

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', endFreq?: number, gainScale = 0.25) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      const vol = Math.max(0.01, Math.min(1, this.volume)) * gainScale;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  playClick() {
    this.tone(520, 0.06, 'triangle', 680, 0.16);
  }

  playJump() {
    this.tone(240, 0.16, 'sine', 560, 0.22);
  }

  playCoin() {
    this.tone(740, 0.08, 'sine', 980, 0.2);
    setTimeout(() => this.tone(1040, 0.12, 'sine', 1320, 0.18), 55);
  }

  playPop() {
    this.tone(420, 0.09, 'triangle', 840, 0.24);
  }

  playShoot() {
    this.tone(680, 0.09, 'square', 220, 0.12);
  }

  playHit() {
    this.tone(180, 0.18, 'sawtooth', 70, 0.22);
  }

  playWin() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      setTimeout(() => this.tone(f, 0.15, 'triangle', undefined, 0.22), idx * 80);
    });
  }

  playGameOver() {
    [380, 310, 240, 160].forEach((f, idx) => {
      setTimeout(() => this.tone(f, 0.18, 'sawtooth', undefined, 0.18), idx * 100);
    });
  }
}

export const soundFX = new SoundController();
