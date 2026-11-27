// The scrolling world: stages, obstacle and pickup spawns, collisions,
// particles and floating score popups. Pure state and stepping — it draws
// nothing; render.js reads this state.
import { FARMER, OBSTACLES, PICKUPS, RUN, STAGES, TURKEY, VIEW } from './config.js';
import { makeRandom } from './random.js';

const SPAWN_X = VIEW.width + 60;
const DESPAWN_X = -160;

export class World {
  constructor(seed = 1) {
    this.reset(seed);
  }

  reset(seed = 1) {
    this.seed = seed;
    this.rng = makeRandom(seed);
    this.scrolled = 0; // px the world has moved, total
    this.distance = 0; // metres escaped
    this.speed = RUN.startSpeed;
    this.time = 0;
    this.stageIndex = 0;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.popups = [];
    this.nextSpawnIn = 420; // px until the first obstacle appears
    this.dustTimer = 0;
    this.leafTimer = 0;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  // The stage the turkey has reached by distance.
  updateStage() {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (this.distance >= STAGES[i].fromMetre) {
        this.stageIndex = i;
        return;
      }
    }
  }

  // A hay bale close enough to hide behind (within one body width).
  hayBaleNear(x, range = 70) {
    for (const obstacle of this.obstacles) {
      if (obstacle.kind !== 'hay') continue;
      if (Math.abs(obstacle.x + obstacle.width / 2 - x) < range) return obstacle;
    }
    return null;
  }

  // One frame of the run. `turkey` is the player state; the return value is
  // the list of events the game loop must answer (stumbles, pickups...).
  step(dt, turkey) {
    const events = [];
    this.time += dt;
    this.updateStage();
    const targetSpeed = Math.min(
      RUN.maxSpeed,
      RUN.startSpeed + this.distance * RUN.speedPerMetre,
    );
    this.speed = targetSpeed;
    this.scrolled += this.speed * dt;
    this.distance = this.scrolled / RUN.pxPerMetre;

    this.spawnAhead();
    this.moveObstacles(dt);
    this.movePickups(dt);
    this.stepParticles(dt);
    this.stepPopups(dt);
    this.ambient(dt, turkey);

    // Collisions with the turkey, unless it is hidden or invulnerable.
    const rect = {
      x: turkey.x,
      y: turkey.y,
      width: turkey.width,
      height: turkey.height,
    };
    if (!turkey.hidden) {
      for (const obstacle of this.obstacles) {
        if (obstacle.passed) continue;
        if (this.overlaps(rect, this.hitbox(obstacle))) {
          if (obstacle.kind === 'puddle') {
            obstacle.passed = true;
            this.splash(obstacle.x, VIEW.groundY);
            events.push({ type: 'splash', x: obstacle.x, y: VIEW.groundY });
            continue;
          }
          obstacle.passed = true;
          events.push({ type: 'stumble', kind: obstacle.kind, x: obstacle.x, y: obstacle.y });
        }
      }
      for (const pickup of this.pickups) {
        if (pickup.taken) continue;
        if (this.overlaps(rect, pickup)) {
          pickup.taken = true;
          events.push({ type: 'pickup', kind: pickup.kind, x: pickup.x, y: pickup.y });
        }
      }
    }
    return events;
  }

  spawnAhead() {
    this.nextSpawnIn -= this.speed * 0.016;
    if (this.nextSpawnIn > 0) return;
    const stage = this.stage;
    const kind = this.rng.weighted(stage.obstacles);
    const size = OBSTACLES[kind];
    const obstacle = {
      kind,
      x: SPAWN_X,
      width: size.width,
      height: size.height,
      y: VIEW.groundY - size.height,
      passed: false,
      phase: this.rng.range(0, Math.PI * 2), // swing phase for knives
      swing: this.rng.range(0.18, 0.28), // pendulum amplitude: a tight arc,
      speed: this.rng.range(0.8, 1.2), // slow enough to time a jump under
    };
    if (kind === 'pumpkin') obstacle.roll = this.rng.range(80, 130); // extra roll speed
    if (kind === 'net') {
      // The net sweeps at head height: only a duck slips under it.
      obstacle.y = VIEW.groundY - 86;
      obstacle.height = 34;
    }
    if (kind === 'puddle') obstacle.y = VIEW.groundY - 12;
    this.obstacles.push(obstacle);

    // A corn arc over anything jumpable rewards the jump.
    if (kind === 'fence' || kind === 'hay' || kind === 'oven' || kind === 'pumpkin') {
      if (this.rng.chance(0.75)) this.cornArc(obstacle);
    }
    // A pie, a feather or a pardon in the clear ground after it.
    const roll = this.rng.next();
    if (roll < 0.3) this.spawnPickup('pie', SPAWN_X + 130, VIEW.groundY - PICKUPS.pie.height);
    else if (roll < 0.42) this.spawnPickup('feather', SPAWN_X + 150, VIEW.groundY - 170);
    else if (roll < 0.46 && (stage.id === 'kitchen' || stage.id === 'gate')) {
      this.spawnPickup('pardon', SPAWN_X + 150, VIEW.groundY - 120);
    }

    const [minGap, maxGap] = stage.obstacleGap;
    // A full jump-and-land cycle takes about 1.15s, and the turkey jumps
    // 0.38s before an obstacle arrives — so the gap must be at least 1.3s
    // of travel, or the next obstacle lands on a turkey still in the air.
    // A rolling pumpkin closes faster than the world scrolls, so the floor
    // counts its top roll speed too.
    const floor = (this.speed + 130) * 1.3;
    this.nextSpawnIn = Math.max(floor, this.rng.range(minGap, maxGap));
  }

  cornArc(obstacle) {
    const centre = obstacle.x + obstacle.width / 2;
    const heights = [VIEW.groundY - 120, VIEW.groundY - 165, VIEW.groundY - 120];
    const offsets = [-42, 0, 42];
    for (let i = 0; i < 3; i += 1) {
      this.spawnPickup('corn', centre + offsets[i], heights[i]);
    }
  }

  spawnPickup(kind, x, y) {
    const size = PICKUPS[kind];
    this.pickups.push({
      kind,
      x,
      y,
      width: size.width,
      height: size.height,
      bob: size.bob,
      phase: this.rng.range(0, Math.PI * 2),
      taken: false,
    });
  }

  moveObstacles(dt) {
    for (const obstacle of this.obstacles) {
      obstacle.x -= this.speed * dt;
      if (obstacle.kind === 'pumpkin') obstacle.x -= (obstacle.roll ?? 160) * dt;
      if (obstacle.kind === 'knife') obstacle.phase += obstacle.speed * dt;
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.width > DESPAWN_X);
  }

  movePickups(dt) {
    for (const pickup of this.pickups) {
      pickup.x -= this.speed * dt;
      pickup.phase += dt * 3;
    }
    this.pickups = this.pickups.filter((p) => !p.taken && p.x + p.width > DESPAWN_X);
  }

  // The knife hangs from a rope and swings: its hitbox is the blade at the
  // end of the rope, not the whole column.
  hitbox(obstacle) {
    if (obstacle.kind !== 'knife') {
      return { x: obstacle.x + 3, y: obstacle.y + 3, width: obstacle.width - 6, height: obstacle.height - 6 };
    }
    const pivotX = obstacle.x + obstacle.width / 2;
    const length = 380; // long enough that the blade sweeps through the turkey's height
    const angle = Math.sin(obstacle.phase) * obstacle.swing;
    const bladeX = pivotX + Math.sin(angle) * length - 9;
    const bladeY = 40 + Math.cos(angle) * length;
    return { x: bladeX, y: bladeY, width: 18, height: 52 };
  }

  overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  ambient(dt, turkey) {
    // Dust at the turkey's feet while it runs on the ground.
    this.dustTimer -= dt;
    if (turkey.grounded && !turkey.hidden && this.dustTimer <= 0) {
      this.dustTimer = 0.12;
      this.particles.push({
        x: turkey.x + 8,
        y: VIEW.groundY - 2,
        vx: -this.speed * 0.25,
        vy: this.rng.range(-40, -12),
        life: 0.5,
        maxLife: 0.5,
        size: this.rng.range(3, 6),
        color: '#d8c49a',
        shape: 'circle',
        gravity: 0,
      });
    }
    // Leaves drift through the farmyard and the barn.
    this.leafTimer -= dt;
    if (this.leafTimer <= 0 && (this.stage.id === 'farmyard' || this.stage.id === 'barn')) {
      this.leafTimer = this.rng.range(0.4, 1.1);
      this.particles.push({
        x: VIEW.width + 10,
        y: this.rng.range(40, 200),
        vx: -this.rng.range(30, 80),
        vy: this.rng.range(10, 35),
        life: this.rng.range(3, 5),
        maxLife: 5,
        size: this.rng.range(5, 9),
        color: this.rng.chance(0.5) ? '#e07840' : '#e8b23a',
        shape: 'leaf',
        gravity: 0,
        spin: this.rng.range(-3, 3),
        angle: 0,
      });
    }
  }

  burst(x, y, color, count, speed = 180) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.rng.range(0, Math.PI * 2);
      const velocity = this.rng.range(speed * 0.3, speed);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 60,
        life: this.rng.range(0.4, 0.9),
        maxLife: 0.9,
        size: this.rng.range(3, 7),
        color,
        shape: 'circle',
        gravity: 500,
      });
    }
  }

  feathers(x, y, count = 14) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x: x + this.rng.range(-16, 16),
        y: y + this.rng.range(-16, 16),
        vx: this.rng.range(-90, 40),
        vy: this.rng.range(-160, -40),
        life: this.rng.range(0.8, 1.4),
        maxLife: 1.4,
        size: this.rng.range(5, 9),
        color: this.rng.chance(0.5) ? '#8a5a2b' : '#f4e3c2',
        shape: 'feather',
        gravity: 260,
        spin: this.rng.range(-4, 4),
        angle: this.rng.range(0, Math.PI * 2),
      });
    }
  }

  splash(x, y) {
    for (let i = 0; i < 10; i += 1) {
      this.particles.push({
        x: x + this.rng.range(0, 70),
        y,
        vx: this.rng.range(-70, 70),
        vy: this.rng.range(-190, -60),
        life: this.rng.range(0.3, 0.6),
        maxLife: 0.6,
        size: this.rng.range(2, 5),
        color: '#7fb3d5',
        shape: 'circle',
        gravity: 700,
      });
    }
  }

  popup(x, y, text, color = '#ffffff') {
    this.popups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  stepParticles(dt) {
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += (particle.gravity ?? 0) * dt;
      if (particle.spin !== undefined) particle.angle += particle.spin * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  stepPopups(dt) {
    for (const popup of this.popups) {
      popup.life -= dt;
      popup.y -= 42 * dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  get farmerGapTarget() {
    return FARMER.startGap;
  }
}
