// The turkey: run, jump, double-flap, duck and hide. Holds the player's
// physics and animation state; render.js draws it.
import { TURKEY, VIEW } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
    this.hearts = 3;
  }

  reset() {
    this.x = TURKEY.x;
    this.y = VIEW.groundY - TURKEY.height;
    this.vy = 0;
    this.width = TURKEY.width;
    this.height = TURKEY.height;
    this.grounded = true;
    this.jumpsUsed = 0;
    this.ducking = false;
    this.hidden = false;
    this.hideTimer = 0;
    this.invulnerable = 0;
    this.runPhase = 0;
    this.stumbleTimer = 0;
    this.gobbled = false; // the title-screen gobble, once per visit
  }

  get feetY() {
    return this.y + this.height;
  }

  // One frame. Returns 'jump' | 'flap' | 'hide' | null for sounds.
  update(dt, input, world) {
    this.runPhase += dt * (world.speed / 26);
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;

    // Hiding: duck beside a hay bale and the farmer walks straight past.
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0 || !world.hayBaleNear(this.x + this.width / 2)) {
        this.hidden = false;
        this.height = TURKEY.height;
        this.y = VIEW.groundY - this.height;
      }
      return null;
    }

    const wantHide = input.duckHeld() && this.grounded && world.hayBaleNear(this.x + this.width / 2);
    if (wantHide) {
      this.hidden = true;
      this.hideTimer = TURKEY.hideSeconds;
      this.height = TURKEY.duckHeight;
      this.y = VIEW.groundY - this.height;
      return 'hide';
    }

    this.ducking = input.duckHeld() && this.grounded;
    this.height = this.ducking ? TURKEY.duckHeight : TURKEY.height;

    if (input.jumpPressed()) {
      if (this.grounded) {
        this.vy = TURKEY.jumpVelocity;
        this.grounded = false;
        this.jumpsUsed = 1;
        return 'jump';
      }
      if (this.jumpsUsed < 2) {
        this.vy = TURKEY.doubleFlapVelocity;
        this.jumpsUsed = 2;
        return 'flap';
      }
    }

    if (!this.grounded) {
      this.vy = Math.min(TURKEY.maxFall, this.vy + TURKEY.gravity * dt);
      this.y += this.vy * dt;
      if (this.y >= VIEW.groundY - this.height) {
        this.y = VIEW.groundY - this.height;
        this.vy = 0;
        this.grounded = true;
        this.jumpsUsed = 0;
      }
    } else {
      this.y = VIEW.groundY - this.height;
    }
    return null;
  }

  // A stumble costs a heart and a flash of invulnerability.
  stumble() {
    this.hearts -= 1;
    this.invulnerable = TURKEY.invulnerableSeconds;
    this.stumbleTimer = 0.35;
    this.vy = -260;
    this.grounded = false;
    this.jumpsUsed = 1;
  }
}
