'use strict';

const playables = {
  readySent: false,
  autoPaused: false,
  wasMutedByHost: false,

  init() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.pause('visibilitychange');
      else this.resume('visibilitychange');
    });
    window.addEventListener('blur', () => this.pause('blur'));
    window.addEventListener('pagehide', () => this.pause('pagehide'));
    window.addEventListener('focus', () => this.resume('focus'));
    window.addEventListener('pageshow', () => this.resume('pageshow'));
    window.addEventListener('message', (event) => this.handleHostMessage(event));
  },

  post(type, data = {}) {
    try {
      window.parent.postMessage({
        source: 'cosmic-ace-alien-assault',
        type,
        version: typeof GAME_VERSION === 'string' ? GAME_VERSION : '1.0.0-playables',
        ...data
      }, '*');
    } catch (_) {}
  },

  ready() {
    if (this.readySent) return;
    this.readySent = true;
    this.post('playable:ready');
  },

  gameStart() {
    this.post('playable:game-start');
  },

  gameOver(score, stats = {}) {
    this.post('playable:game-over', { score: Math.floor(score || 0), stats });
  },

  pause(reason = 'host') {
    if (typeof game === 'undefined' || game.state !== 'playing') return;
    this.autoPaused = true;
    game.state = 'paused';
    game.paused = true;
    if (typeof audio !== 'undefined' && audio.ctx && audio.ctx.state === 'running') audio.ctx.suspend();
    this.post('playable:pause', { reason });
  },

  resume(reason = 'host') {
    if (typeof game === 'undefined' || !this.autoPaused || game.state !== 'paused') return;
    this.autoPaused = false;
    game.state = 'playing';
    game.paused = false;
    if (typeof audio !== 'undefined' && audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
    this.post('playable:resume', { reason });
  },

  setMuted(muted) {
    if (typeof audio === 'undefined') return;
    this.wasMutedByHost = muted;
    audio.muted = !!muted;
    if (typeof game !== 'undefined') game.saveSettings();
    this.post('playable:audio', { muted: audio.muted });
  },

  handleHostMessage(event) {
    const payload = event && event.data;
    const type = typeof payload === 'string' ? payload : payload && (payload.type || payload.event || payload.command);
    if (!type) return;
    const normalized = String(type).toLowerCase().replace(/^playable:/, '').replace(/^youtube:/, '');
    if (normalized === 'pause' || normalized === 'game-pause' || normalized === 'visibility-pause') this.pause('host-message');
    if (normalized === 'resume' || normalized === 'game-resume' || normalized === 'continue') this.resume('host-message');
    if (normalized === 'mute' || normalized === 'audio-mute') this.setMuted(true);
    if (normalized === 'unmute' || normalized === 'audio-unmute') this.setMuted(false);
  }
};

playables.init();
