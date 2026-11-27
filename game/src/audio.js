// Every sound in the game is synthesised with WebAudio — no audio files,
// no network. Each effect is a few oscillators or a burst of filtered noise.
export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Browsers only let audio start after a gesture, so the context is built
  // lazily on the first call that follows one. Silent until then.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  // One oscillator note that slides from `from` Hz to `to` Hz.
  tone(from, to, seconds, type = 'sine', volume = 0.2, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, from), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  // A short burst of noise, for thuds and rustles.
  noise(seconds, volume = 0.25, delay = 0, lowpass = 1200) {
    if (this.muted || !this.ensure()) return;
    const start = this.ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
  }

  click() {
    this.tone(700, 900, 0.06, 'triangle', 0.12);
  }

  jump() {
    this.tone(320, 640, 0.14, 'triangle', 0.16);
  }

  flap() {
    this.noise(0.09, 0.1, 0, 2400);
    this.tone(420, 700, 0.1, 'triangle', 0.1);
  }

  corn() {
    this.tone(880, 880, 0.07, 'sine', 0.14);
    this.tone(1318, 1318, 0.12, 'sine', 0.14, 0.07);
  }

  pie() {
    this.tone(660, 660, 0.08, 'sine', 0.15);
    this.tone(880, 880, 0.08, 'sine', 0.15, 0.08);
    this.tone(1108, 1108, 0.14, 'sine', 0.15, 0.16);
  }

  feather() {
    this.tone(523, 1046, 0.22, 'sine', 0.14);
    this.tone(784, 1568, 0.22, 'sine', 0.1, 0.05);
  }

  pardon() {
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, freq, 0.16, 'triangle', 0.14, i * 0.09));
  }

  // Three quick descending clucks: the turkey's own gobble.
  gobble() {
    [300, 240, 190].forEach((freq, i) => {
      this.tone(freq, freq * 0.8, 0.09, 'sawtooth', 0.07, i * 0.1);
    });
  }

  hit() {
    this.noise(0.18, 0.3, 0, 900);
    this.tone(180, 60, 0.22, 'sawtooth', 0.18);
  }

  hide() {
    this.noise(0.25, 0.12, 0, 3000);
  }

  caught() {
    [392, 330, 262, 196].forEach((freq, i) => this.tone(freq, freq * 0.94, 0.22, 'sawtooth', 0.14, i * 0.16));
  }

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((freq, i) => this.tone(freq, freq, 0.18, 'triangle', 0.15, i * 0.11));
  }
}
