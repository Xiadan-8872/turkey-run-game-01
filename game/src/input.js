// Keyboard and mouse input. Edges (just pressed) are consumed on read, so a
// single keypress never fires twice; held keys stay readable for ducking.
import { KEYS } from './config.js';

export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.onFirstGesture = null;
    this.gestureSeen = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.down.add(event.code);
      this.pressed.add(event.code);
      this.noteGesture();
      if (KEYS.jump.includes(event.code) || event.code === 'Space') event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.down.delete(event.code);
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
      this.noteGesture();
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });
  }

  noteGesture() {
    if (!this.gestureSeen) {
      this.gestureSeen = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  // True once for the frame the key went down, then consumed.
  wasPressed(codes) {
    for (const code of codes) {
      if (this.pressed.has(code)) {
        this.pressed.delete(code);
        return true;
      }
    }
    return false;
  }

  isHeld(codes) {
    return codes.some((code) => this.down.has(code));
  }

  // A click anywhere counts as a jump / start tap.
  takeClick() {
    return this.clicks.shift() ?? null;
  }

  hasClick() {
    return this.clicks.length > 0;
  }

  jumpPressed() {
    return this.wasPressed(KEYS.jump) || this.takeClick() !== null;
  }

  duckHeld() {
    return this.isHeld(KEYS.duck);
  }

  startPressed() {
    return this.wasPressed(KEYS.start) || this.takeClick() !== null;
  }

  restartPressed() {
    return this.wasPressed(KEYS.restart) || this.takeClick() !== null;
  }

  pausePressed() {
    return this.wasPressed(KEYS.pause);
  }

  mutePressed() {
    return this.wasPressed(KEYS.mute);
  }

  // Call at the end of every frame so stale edges do not linger.
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}
