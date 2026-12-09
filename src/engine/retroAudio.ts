/**
 * Pure Web Audio API 8-bit chiptune synthesizer.
 * Zero external audio assets; lazily unlocks on first user gesture and never throws in headless environments.
 */

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmEnabled = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopBgmTimer();
    } else if (this.bgmEnabled) {
      this.ensureContext();
      this.startBgmTimer();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    if (this.bgmEnabled && !this.muted) {
      this.ensureContext();
      this.startBgmTimer();
    } else {
      this.stopBgmTimer();
    }
    return this.bgmEnabled;
  }

  public isBgmPlaying(): boolean {
    return this.bgmEnabled && !this.muted;
  }

  public startCozyBgmIfActive(): void {
    if (!this.muted && !this.bgmEnabled) {
      this.bgmEnabled = true;
      this.ensureContext();
      this.startBgmTimer();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainPeak = 0.06,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStep(): void {
    this.playTone(155, 0.045, 'triangle', 0.035, 0, 110);
  }

  public playUiClick(): void {
    this.playTone(540, 0.055, 'triangle', 0.05, 0, 680);
  }

  public playCorrect(): void {
    this.playTone(523.25, 0.09, 'triangle', 0.07, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.07, 0.08);
    this.playTone(783.99, 0.16, 'triangle', 0.075, 0.16);
  }

  public playWrong(): void {
    this.playTone(290, 0.11, 'sawtooth', 0.045, 0, 210);
    this.playTone(220, 0.14, 'sawtooth', 0.04, 0.09, 170);
  }

  public playCatch(isPizza: boolean): void {
    if (isPizza) {
      this.playTone(587.33, 0.07, 'square', 0.045, 0);
      this.playTone(880.0, 0.12, 'square', 0.05, 0.06);
    } else {
      this.playTone(659.25, 0.06, 'triangle', 0.065, 0, 783.99);
    }
  }

  public playBonk(): void {
    this.playTone(165, 0.12, 'sawtooth', 0.055, 0, 92);
  }

  public playShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Crisp mechanical shutter click + tiny white-noise snap
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.value = 0.09;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.playTone(980, 0.035, 'triangle', 0.04, 0.015, 420);
  }

  public playStationClear(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.28 : 0.1, 'triangle', 0.07, i * 0.085);
    });
  }

  public playFanfare10080(): void {
    const melody = [
      { f: 523.25, d: 0.14, t: 0.0 },
      { f: 659.25, d: 0.14, t: 0.14 },
      { f: 783.99, d: 0.14, t: 0.28 },
      { f: 987.77, d: 0.16, t: 0.42 },
      { f: 1046.5, d: 0.42, t: 0.58 },
    ];
    for (const m of melody) {
      this.playTone(m.f, m.d, 'triangle', 0.07, m.t);
      this.playTone(m.f / 2, m.d, 'sine', 0.04, m.t);
    }
  }

  private startBgmTimer(): void {
    if (this.bgmTimer !== null || typeof window === 'undefined') return;
    // Cozy warm retro cinema pentatonic lullaby in C major / A minor (gentle 142 BPM eighth steps)
    const melody: (number | null)[] = [
      523.25, null, 659.25, 587.33, 523.25, null, 392.0, null,
      440.0, null, 523.25, 587.33, 659.25, null, null, null,
      587.33, null, 659.25, 783.99, 659.25, null, 523.25, null,
      440.0, null, 392.0, 440.0, 523.25, null, null, null,
    ];
    const bass: (number | null)[] = [
      130.81, null, null, null, 196.0, null, null, null,
      110.0, null, null, null, 164.81, null, null, null,
      146.83, null, null, null, 196.0, null, null, null,
      174.61, null, 196.0, null, 130.81, null, null, null,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmEnabled) return;
      const idx = this.bgmStep % melody.length;
      const m = melody[idx];
      const b = bass[idx];
      if (m) this.playTone(m, 0.22, 'triangle', 0.022);
      if (b) this.playTone(b, 0.32, 'sine', 0.024);
      this.bgmStep++;
    }, 260);
  }

  private stopBgmTimer(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const retroAudio = new RetroAudioEngine();
