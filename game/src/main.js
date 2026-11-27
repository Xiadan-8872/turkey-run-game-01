// Gobble Breakout — the game loop and the state machine: title, play,
// paused, caught, escaped. Wires input, sound, world, turkey, farmer and
// the renderer together, and stages screenshots when ?shot= is given.
import { RUN, VIEW } from './config.js';
import { World } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Sound } from './audio.js';
import { Input } from './input.js';
import { drawGame } from './render.js';
import { stageShot, simulateStep } from './shots.js';

const STEP = 1 / 60;
const BEST_KEY = 'gobble-breakout-best-metres';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = new World(7);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.sound = new Sound();
    this.input = new Input(canvas);
    this.screen = 'title';
    this.score = 0;
    this.best = this.loadBest();
    this.time = 0;
    this.playTime = 0;
    this.shake = 0;
    this.muted = false;
    this.shotMode = null;
    this.accumulator = 0;
    this.lastStamp = 0;

    this.input.onFirstGesture = () => this.sound.ensure();
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  loadBest() {
    try {
      const stored = window.localStorage.getItem(BEST_KEY);
      const metres = stored === null ? 0 : Number.parseInt(stored, 10);
      return Number.isFinite(metres) ? Math.max(0, metres) : 0;
    } catch {
      return 0; // private mode or no storage: best lives in memory only
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // No storage available; the in-memory best still shows.
    }
  }

  resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    const scale = Math.min(this.canvas.width / VIEW.width, this.canvas.height / VIEW.height);
    this.viewScale = scale / dpr;
    this.viewOffsetX = (width - VIEW.width * this.viewScale) / 2;
    this.viewOffsetY = (height - VIEW.height * this.viewScale) / 2;
    this.dpr = dpr;
  }

  reset(seed) {
    this.world.reset(seed);
    this.turkey.reset();
    this.turkey.hearts = 3;
    this.farmer.reset();
    this.score = 0;
    this.shake = 0;
    this.playTime = 0;
  }

  start() {
    this.reset((Math.random() * 0xffffffff) >>> 0);
    this.screen = 'play';
    this.sound.gobble();
  }

  endRun(escaped) {
    this.screen = escaped ? 'escaped' : 'caught';
    const metres = Math.floor(this.world.distance);
    if (metres > this.best) {
      this.best = metres;
      this.saveBest();
    }
    if (escaped) this.sound.escaped();
    else this.sound.caught();
  }

  // One fixed step of the run, with sounds for what happened.
  stepPlay() {
    if (this.input.pausePressed()) {
      this.screen = 'paused';
      this.sound.click();
      return;
    }
    if (this.input.mutePressed()) this.toggleMute();
    this.playTime += STEP;
    const { events, action } = simulateStep(this, this.input);
    if (action === 'jump') this.sound.jump();
    if (action === 'flap') this.sound.flap();
    if (action === 'hide') this.sound.hide();
    for (const event of events) {
      if (event.type === 'pickup') {
        if (event.kind === 'corn') this.sound.corn();
        if (event.kind === 'pie') this.sound.pie();
        if (event.kind === 'feather') this.sound.feather();
        if (event.kind === 'pardon') this.sound.pardon();
      }
      if (event.type === 'stumble') this.sound.hit();
    }
    if (this.turkey.hearts <= 0 || this.farmer.caught) {
      this.endRun(false);
      return;
    }
    if (this.world.distance >= RUN.escapeMetres) {
      this.endRun(true);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.sound.setMuted(this.muted);
  }

  frame(stamp) {
    const dt = Math.min(0.1, (stamp - this.lastStamp) / 1000 || 0);
    this.lastStamp = stamp;
    this.time += dt;

    if (this.shotMode === null) {
      if (this.screen === 'title' && this.input.startPressed()) {
        this.sound.ensure();
        this.start();
      } else if (this.screen === 'paused' && this.input.pausePressed()) {
        this.screen = 'play';
        this.sound.click();
      } else if ((this.screen === 'caught' || this.screen === 'escaped') && this.input.restartPressed()) {
        this.sound.ensure();
        this.sound.click();
        this.start();
      } else if (this.screen === 'play') {
        this.accumulator += dt;
        let guard = 0;
        while (this.accumulator >= STEP && guard < 5) {
          this.stepPlay();
          this.accumulator -= STEP;
          guard += 1;
          if (this.screen !== 'play') break;
        }
        if (guard === 5) this.accumulator = 0;
      }
      if (this.input.mutePressed() && this.screen !== 'play') this.toggleMute();
    }

    this.draw();
    this.input.endFrame();
    requestAnimationFrame((next) => this.frame(next));
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1a120a';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const scale = this.viewScale * this.dpr;
    ctx.setTransform(scale, 0, 0, scale, this.viewOffsetX * this.dpr, this.viewOffsetY * this.dpr);
    drawGame(ctx, this);
  }

  run() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      // A screenshot scene: stage it once and hold the frame still.
      this.shotMode = shot;
      stageShot(shot, this);
      this.time = 0;
    }
    requestAnimationFrame((stamp) => {
      this.lastStamp = stamp;
      this.frame(stamp);
    });
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.run();
