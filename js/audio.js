'use strict';

const audio = {
  ctx: null,
  unlocked: false,
  muted: false,
  musicMuted: false,
  musicNode: null,
  musicGain: null,
  storageKey: 'cosmicAce.settings.v1',

  loadSettings() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      this.muted = !!saved.soundMuted;
      this.musicMuted = !!saved.musicMuted;
    } catch (_) {}
  },

  saveSettings() {
    try {
      const current = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
      localStorage.setItem(this.storageKey, JSON.stringify({
        ...current,
        soundMuted: this.muted,
        musicMuted: this.musicMuted
      }));
    } catch (_) {}
  },

  unlock() {
    if (this.unlocked) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = this.ctx || new AudioContextClass();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.unlocked = true;
    this.startMusic();
  },

  tone(freq, duration, type = 'sine', volume = 0.08, slide = 0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  },

  noise(duration, volume = 0.08, filterFreq = 900) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, Math.max(1, this.ctx.sampleRate * duration), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    src.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(now);
  },

  laser() { this.tone(760, 0.08, 'square', 0.035, -360); },
  enemyHit() { this.tone(260, 0.05, 'triangle', 0.035, -80); },
  explosion() { this.noise(0.22, 0.12, 650); this.tone(90, 0.18, 'sawtooth', 0.05, -45); },
  bossExplosion() { this.noise(0.55, 0.18, 420); this.tone(70, 0.5, 'sawtooth', 0.08, -40); },
  powerup() { this.tone(520, 0.08, 'sine', 0.05, 260); setTimeout(() => this.tone(880, 0.08, 'sine', 0.04), 70); },
  uiClick() { this.tone(420, 0.05, 'triangle', 0.035, 120); },
  gameOver() { this.tone(220, 0.18, 'sawtooth', 0.06, -80); setTimeout(() => this.tone(110, 0.35, 'sawtooth', 0.05, -30), 130); },

  toggleSound() {
    this.muted = !this.muted;
    this.saveSettings();
  },

  toggleMusic() {
    this.musicMuted = !this.musicMuted;
    if (this.musicGain) this.musicGain.gain.value = this.musicMuted ? 0 : 0.018;
    this.saveSettings();
  },

  startMusic() {
    if (!this.ctx || this.musicNode) return;
    this.musicNode = this.ctx.createOscillator();
    this.musicGain = this.ctx.createGain();
    this.musicNode.type = 'sine';
    this.musicNode.frequency.value = 55;
    this.musicGain.gain.value = this.musicMuted ? 0 : 0.018;
    this.musicNode.connect(this.musicGain).connect(this.ctx.destination);
    this.musicNode.start();
  }
};

audio.loadSettings();
