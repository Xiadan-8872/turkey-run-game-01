// Screenshot scenes behind ?shot=title|play|kitchen|end. Each one plays the
// real rules forward from a fresh world with a fixed seed, steered by a
// simple autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame.
import { RUN, VIEW } from './config.js';

const STEP = 1 / 60;
const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const KITCHEN_METRES = 640;
const LIMIT_SECONDS = 900;

/**
 * A fake input for the autopilot: jumpPressed() fires once per decision, and
 * duckHeld() stays true while a net sweeps past. It never hides — hiding
 * stalls the run, and a screenshot wants the turkey moving. The jump is
 * timed by seconds to impact, not pixels: the turkey's jump peaks 0.37s
 * after it leaves the ground, so firing then puts the peak over the
 * obstacle at any speed.
 */
export function makeAutopilot(game, skillful) {
  let prevJump = false;
  let prevFlap = false;
  return {
    jumpPressed() {
      if (!skillful) return false;
      const { world, turkey } = game;
      const ahead = nearestThreat(world, turkey);
      if (ahead === null) {
        prevJump = false;
        prevFlap = false;
        return false;
      }
      const front = turkey.x + turkey.width;
      // A rolling pumpkin closes faster than the world scrolls.
      const approach = ahead.approach ?? world.speed;
      const secondsToImpact = (ahead.threatX - front) / approach;
      if (turkey.grounded) {
        // Fire so the jump peaks as the obstacle arrives.
        const want = secondsToImpact < 0.38;
        const fire = want && !prevJump;
        prevJump = want;
        prevFlap = false;
        return fire;
      }
      // Airborne: a second flap over a wide obstacle, on its own edge.
      // Only once the turkey is past the steep part of the climb — flapping
      // while still rising wastes the one double-flap on the obstacle the
      // jump already clears. Being airborne also re-arms the ground jump,
      // so the turkey can jump again the moment it lands.
      prevJump = false;
      const wantFlap = turkey.vy > -100 && turkey.jumpsUsed < 2 && secondsToImpact < 0.3;
      const fire = wantFlap && !prevFlap;
      prevFlap = wantFlap;
      return fire;
    },
    duckHeld() {
      if (!skillful) return false;
      const { world, turkey } = game;
      const net = world.obstacles.find(
        (o) => o.kind === 'net' && !o.passed && o.x > turkey.x - 40 && o.x < turkey.x + 170,
      );
      if (!net) return false;
      // Never duck beside a hay bale: the turkey would hide instead.
      return world.hayBaleNear(turkey.x + turkey.width / 2) === null;
    },
  };
}

/**
 * The closest obstacle ahead that the turkey must answer, or null. The
 * returned threatX is the x the turkey must clear: the obstacle's left edge
 * while it is ahead, its right edge while the turkey is already over it
 * (the turkey must stay up until it has passed that edge). A swinging
 * knife is judged by its blade, which sweeps 200px either side of its
 * pivot.
 */
function nearestThreat(world, turkey) {
  const front = turkey.x + turkey.width;
  let best = null;
  const consider = (threatX, rightEdge, kind, approach) => {
    if (rightEdge < turkey.x - 5) return; // fully behind the turkey
    if (threatX > front + 340) return; // too far to answer yet
    if (best === null || threatX < best.threatX) best = { threatX, kind, approach };
  };
  for (const obstacle of world.obstacles) {
    if (obstacle.passed) continue;
    if (obstacle.kind === 'knife') {
      const box = world.hitbox(obstacle);
      // A swung-away knife hangs high enough to run under.
      if (box.y + box.height < VIEW.groundY - 110) continue;
      consider(box.x, box.x + box.width, 'knife', world.speed);
      continue;
    }
    const left = obstacle.x;
    const right = obstacle.x + obstacle.width;
    // A rolling pumpkin closes faster than the world scrolls.
    const approach = obstacle.kind === 'pumpkin' ? world.speed + (obstacle.roll ?? 105) : world.speed;
    consider(left >= front ? left : right, right, obstacle.kind, approach);
  }
  return best;
}

// One simulated step: the turkey answers the input, the world moves, and the
// score and farmer follow the events, exactly as the live loop does. Shared
// by the screenshots and the live game so a shot is a real run.
export function simulateStep(game, input) {
  const { world, turkey, farmer } = game;
  const action = turkey.update(STEP, input, world);
  if (action === 'jump' || action === 'flap') world.burst(turkey.x + 20, VIEW.groundY, '#d8c49a', 2, 60);
  const events = world.step(STEP, turkey);
  farmer.update(STEP, events, turkey.hidden, world.speed);
  for (const event of events) {
    if (event.type === 'pickup') {
      game.score += { corn: 10, pie: 25, feather: 50, pardon: 100 }[event.kind] ?? 0;
      world.popup(event.x, event.y - 24, `+${{ corn: 10, pie: 25, feather: 50, pardon: 100 }[event.kind] ?? 0}`, '#ffe27a');
    }
    if (event.type === 'stumble') {
      turkey.stumble();
      world.feathers(turkey.x + 27, turkey.y + 30);
      game.shake = 12;
    }
  }
  game.score = Math.max(game.score, Math.floor(world.distance));
  if (game.shake > 0) game.shake = Math.max(0, game.shake - STEP * 30);
  return { events, action };
}

function runForward(game, seconds, skillful, stopAt) {
  const input = makeAutopilot(game, skillful);
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    simulateStep(game, input);
    if (game.turkey.hearts <= 0 || game.farmer.caught) return 'caught';
    if (stopAt && game.world.distance >= stopAt) return 'reached';
  }
  return 'time';
}

/**
 * Set `game` to the named scene and return the screen to draw over it.
 * Kitchen retries seeds until a run survives that far; the first seed that
 * makes it is the shot's seed.
 */
export function stageShot(name, game) {
  const seeds = name === 'kitchen' ? [7, 8, 9, 11, 13, 17, 19, 23] : [7];
  for (const seed of seeds) {
    game.reset(seed);
    if (name === 'title') {
      runForward(game, TITLE_SECONDS, true);
      game.screen = 'title';
      game.shake = 0; // a still frame: the screenshot must not wobble
      return 'title';
    }
    if (name === 'play') {
      runForward(game, PLAY_SECONDS, true);
      game.screen = 'play';
      game.shake = 0;
      return 'play';
    }
    if (name === 'kitchen') {
      const outcome = runForward(game, LIMIT_SECONDS, true, KITCHEN_METRES);
      if (outcome === 'reached') {
        // Hold the frame until the oven — the kitchen's signature hazard —
        // is on screen, so the shot shows what the stage is about.
        const input = makeAutopilot(game, true);
        for (let i = 0; i < Math.floor(25 / STEP); i += 1) {
          const oven = game.world.obstacles.find(
            (o) => o.kind === 'oven' && !o.passed && o.x > 380 && o.x < 820,
          );
          if (oven || game.world.distance >= 880) break;
          simulateStep(game, input);
          if (game.turkey.hearts <= 0 || game.farmer.caught) break;
        }
        game.screen = 'play';
        game.shake = 0;
        return 'play';
      }
      continue; // this seed got caught: try the next one
    }
    // end: a hurried player who never jumps gets caught fast.
    runForward(game, LIMIT_SECONDS, false);
    game.screen = 'caught';
    game.shake = 0;
    return 'caught';
  }
  // No seed reached the kitchen: show the best attempt as a play frame.
  game.screen = 'play';
  game.shake = 0;
  return 'play';
}

export const SHOT_NAMES = ['title', 'play', 'kitchen', 'end'];
