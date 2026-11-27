// The farmer: he runs behind the turkey the whole way, gains on every
// stumble, and searches a hay bale when the turkey hides. His gap is the
// run's real health bar — reach zero and the turkey is dinner.
import { FARMER, VIEW } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap;
    this.state = 'chase'; // chase | search | lunge
    this.stateTimer = 0;
    this.runPhase = 0;
    this.width = 46;
    this.height = 82;
  }

  get x() {
    // His front foot sits `gap` px behind the turkey's back foot.
    return 220 - this.gap - this.width;
  }

  get y() {
    return VIEW.groundY - this.height;
  }

  // `events` are this frame's world events; `hidden` is the turkey's state.
  update(dt, events, hidden, worldSpeed) {
    this.runPhase += dt * (worldSpeed / 24);
    if (this.stateTimer > 0) this.stateTimer -= dt;

    for (const event of events) {
      if (event.type === 'stumble') {
        this.gap = Math.max(0, this.gap - FARMER.stumbleCost);
        this.state = 'lunge';
        this.stateTimer = FARMER.lungeSeconds;
      }
      if (event.type === 'splash') {
        // A puddle costs ground, not rhythm: the farmer closes in, but the
        // world never slows, so a jump timed before the splash still lands.
        this.gap = Math.max(0, this.gap - FARMER.splashCost);
      }
    }

    if (hidden && this.state !== 'search') {
      this.state = 'search';
      this.stateTimer = FARMER.searchSeconds;
    }
    if (this.state === 'search' && this.stateTimer <= 0) {
      // He gives up on the bale and the turkey slips further ahead.
      this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.hideBonus);
      this.state = 'chase';
    }
    if (this.state === 'lunge' && this.stateTimer <= 0) this.state = 'chase';

    // Clean running slowly pulls the turkey clear.
    if (this.state === 'chase' && !hidden) {
      this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.recoverPerSecond * dt);
    }
  }

  get caught() {
    return this.gap <= FARMER.catchGap;
  }
}
