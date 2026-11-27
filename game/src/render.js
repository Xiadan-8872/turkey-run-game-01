// Every pixel of Gobble Breakout, drawn on one canvas in a 960x540 logical
// space. The turkey, the farmer, the farm and the kitchen are all shapes in
// code — no image files, nothing fetched.
import { VIEW } from './config.js';

const FONT = '"Trebuchet MS", "Comic Sans MS", "Segoe UI", sans-serif';

// Clouds drift on their own slow clock so the sky never sits still.
const CLOUDS = [
  { x: 90, y: 64, scale: 1.1, speed: 6 },
  { x: 330, y: 42, scale: 0.8, speed: 9 },
  { x: 560, y: 84, scale: 1.3, speed: 5 },
  { x: 780, y: 52, scale: 0.9, speed: 8 },
  { x: 920, y: 110, scale: 0.7, speed: 11 },
];

function circle(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size / 8);
  ctx.strokeStyle = 'rgba(60, 30, 10, 0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawSky(ctx, stage, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun or moon, by stage.
  ctx.fillStyle = stage.sun;
  if (stage.id === 'kitchen') {
    circle(ctx, 830, 74, 30);
    ctx.fillStyle = '#2c2a55';
    circle(ctx, 842, 66, 26);
  } else {
    circle(ctx, 830, 74, 34);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    circle(ctx, 830, 74, 42);
    ctx.fillStyle = stage.sun;
    circle(ctx, 830, 74, 34);
  }
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + time * cloud.speed) % (VIEW.width + 220)) - 110;
    const cy = cloud.y;
    const s = cloud.scale;
    ellipse(ctx, cx, cy, 34 * s, 16 * s);
    ellipse(ctx, cx - 22 * s, cy + 5 * s, 22 * s, 12 * s);
    ellipse(ctx, cx + 24 * s, cy + 5 * s, 24 * s, 13 * s);
  }
}

function drawHills(ctx, stage, scrolled) {
  ctx.fillStyle = stage.hills;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.groundY);
  for (let x = 0; x <= VIEW.width; x += 24) {
    const y = VIEW.groundY - 46 - Math.sin((x + scrolled * 0.3) * 0.006) * 22 - Math.sin((x + scrolled * 0.3) * 0.013) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY);
  ctx.closePath();
  ctx.fill();

  if (stage.id === 'barn') {
    // The old barn on the horizon.
    const bx = 640 - ((scrolled * 0.3) % 1400);
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(bx, VIEW.groundY - 118, 150, 118);
    ctx.beginPath();
    ctx.moveTo(bx - 12, VIEW.groundY - 118);
    ctx.lineTo(bx + 75, VIEW.groundY - 168);
    ctx.lineTo(bx + 162, VIEW.groundY - 118);
    ctx.closePath();
    ctx.fillStyle = '#5d2b21';
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(bx + 58, VIEW.groundY - 62, 34, 62);
  }
  if (stage.id === 'kitchen') {
    // A kitchen window and a shelf of pots on the back wall, kept clear of
    // the score (left) and the farmer bar (centre).
    ctx.fillStyle = '#3a2f52';
    ctx.fillRect(0, 120, VIEW.width, 10);
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(140, 60, 110, 60);
    ctx.strokeStyle = '#3a2f52';
    ctx.lineWidth = 6;
    ctx.strokeRect(140, 60, 110, 60);
    ctx.beginPath();
    ctx.moveTo(195, 60);
    ctx.lineTo(195, 120);
    ctx.moveTo(140, 90);
    ctx.lineTo(250, 90);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = ['#c96a3b', '#8a9a5b', '#5b7fa6', '#b5893c'][i];
      circle(ctx, 430 + i * 70, 155, 18);
    }
  }
}

function drawGround(ctx, stage, scrolled) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 6);
  // Fence posts scrolling past, and grass tufts.
  ctx.fillStyle = stage.fence;
  const spacing = 120;
  const offset = -(scrolled % spacing);
  for (let x = offset; x < VIEW.width; x += spacing) {
    ctx.fillRect(x, VIEW.groundY - 34, 8, 34);
    ctx.fillRect(x + 8, VIEW.groundY - 30, spacing - 8, 5);
    ctx.fillRect(x + 8, VIEW.groundY - 18, spacing - 8, 5);
  }
  ctx.strokeStyle = stage.groundDark;
  ctx.lineWidth = 2;
  for (let x = offset + 40; x < VIEW.width; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.groundY + 26);
    ctx.lineTo(x - 4, VIEW.groundY + 14);
    ctx.moveTo(x, VIEW.groundY + 26);
    ctx.lineTo(x + 4, VIEW.groundY + 14);
    ctx.stroke();
  }
  if (stage.id === 'kitchen') {
    // Checkerboard kitchen tiles underfoot.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let x = offset; x < VIEW.width; x += 60) {
      ctx.fillRect(x, VIEW.groundY + 34, 30, 36);
    }
  }
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87c22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, (o.width / 2) * (1 - Math.abs(i) * 0.16), (o.height / 2) * (1 - Math.abs(i) * 0.16), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(o.x + 4, o.y + o.height - 8, o.width - 8, 5);
}

function drawFenceObstacle(ctx, o) {
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(o.x, o.y + 8, 8, o.height - 8);
  ctx.fillRect(o.x + o.width - 8, o.y + 8, 8, o.height - 8);
  ctx.fillRect(o.x, o.y + 12, o.width, 8);
  ctx.fillRect(o.x, o.y + 32, o.width, 8);
  ctx.fillStyle = '#96602e';
  ctx.fillRect(o.x, o.y, o.width, 8);
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#3d3a44';
  ctx.fillRect(o.x, o.y, o.width, o.height);
  ctx.fillStyle = '#55505f';
  ctx.fillRect(o.x + 6, o.y + 6, o.width - 12, 16);
  // The glowing door: do not step in.
  const glow = 0.7 + Math.sin(time * 6) * 0.3;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 60)}, 40, 0.95)`;
  ctx.fillRect(o.x + 14, o.y + 30, o.width - 28, 34);
  ctx.fillStyle = '#2a272f';
  ctx.fillRect(o.x + 14, o.y + 30, o.width - 28, 6);
  // Smoke curling from the chimney.
  ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
  const puff = (time * 0.7) % 1;
  circle(ctx, o.x + o.width - 16, o.y - 12 - puff * 26, 6 + puff * 8);
  circle(ctx, o.x + o.width - 24, o.y - 26 - puff * 26, 5 + puff * 6);
  ctx.fillStyle = '#2a272f';
  ctx.fillRect(o.x + o.width - 26, o.y - 14, 14, 14);
}

function drawKnife(ctx, o, world) {
  const pivotX = o.x + o.width / 2;
  const length = 380; // matches the hitbox in world.js
  const angle = Math.sin(o.phase) * o.swing;
  const bladeX = pivotX + Math.sin(angle) * length;
  const bladeY = 40 + Math.cos(angle) * length;
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, 0);
  ctx.lineTo(bladeX, bladeY);
  ctx.stroke();
  ctx.save();
  ctx.translate(bladeX, bladeY);
  ctx.rotate(angle);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(-9, -26);
  ctx.lineTo(9, -26);
  ctx.lineTo(9, 14);
  ctx.lineTo(0, 26);
  ctx.lineTo(-9, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-11, -34, 22, 10);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -20);
  ctx.lineTo(2, 10);
  ctx.stroke();
  ctx.restore();
}

function drawPumpkin(ctx, o, time) {
  const cx = o.x + o.width / 2;
  const cy = o.y + o.height / 2;
  ctx.fillStyle = '#e07840';
  ellipse(ctx, cx, cy, 24, 21);
  ctx.strokeStyle = '#b85a26';
  ctx.lineWidth = 2;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy, 7, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b7a3a';
  ctx.fillRect(cx - 3, cy - 26, 6, 10);
  // A grumpy face: this one is coming for you.
  ctx.fillStyle = '#3a2410';
  circle(ctx, cx - 8, cy - 4, 3);
  circle(ctx, cx + 8, cy - 4, 3);
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 8);
  ctx.lineTo(cx + 8, cy + 8);
  ctx.lineTo(cx, cy + 13);
  ctx.closePath();
  ctx.fill();
}

function drawPuddle(ctx, o, time) {
  ctx.fillStyle = '#5b9bc4';
  ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ellipse(ctx, o.x + o.width / 2 - 12, o.y + o.height / 2 - 2, 16, 3);
}

function drawNet(ctx, o, time) {
  const cx = o.x + o.width / 2;
  const cy = o.y + o.height / 2;
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(o.x - 26, cy + 26);
  ctx.lineTo(cx - 14, cy);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 230, 200, 0.9)';
  circle(ctx, cx, cy, 26);
  ctx.strokeStyle = '#a08a5a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + i * 10);
    ctx.lineTo(cx + 22, cy + i * 10);
    ctx.moveTo(cx + i * 10, cy - 22);
    ctx.lineTo(cx + i * 10, cy + 22);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  circle(ctx, cx, cy, 26);
}

function drawObstacle(ctx, o, world, time) {
  if (o.kind === 'fence') drawFenceObstacle(ctx, o);
  else if (o.kind === 'hay') drawHay(ctx, o);
  else if (o.kind === 'oven') drawOven(ctx, o, time);
  else if (o.kind === 'knife') drawKnife(ctx, o, world);
  else if (o.kind === 'pumpkin') drawPumpkin(ctx, o, time);
  else if (o.kind === 'puddle') drawPuddle(ctx, o, time);
  else if (o.kind === 'net') drawNet(ctx, o, time);
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(p.phase) * p.bob * 0.4;
  const x = p.x + p.width / 2;
  const y = p.y + p.height / 2 + bob;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#5b7a3a';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 6);
    ctx.lineTo(x - 18, y + 14);
    ctx.lineTo(x - 6, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, x, y, 9, 14);
    ctx.fillStyle = '#d9a41f';
    for (let i = -1; i <= 1; i += 1) {
      for (let j = -1; j <= 1; j += 1) circle(ctx, x + i * 5, y + j * 7, 1.6);
    }
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 10);
    ctx.lineTo(x + 14, y + 10);
    ctx.lineTo(x + 14, y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 8);
    ctx.lineTo(x + 11, y + 8);
    ctx.lineTo(x + 11, y - 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    circle(ctx, x + 4, y - 6, 4);
  } else if (p.kind === 'feather') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a41f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 15);
    ctx.stroke();
    ctx.restore();
  } else if (p.kind === 'pardon') {
    ctx.fillStyle = '#fff8e0';
    ctx.fillRect(x - 15, y - 19, 30, 38);
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 15, y - 19, 30, 38);
    ctx.fillStyle = '#b03a2e';
    circle(ctx, x, y + 8, 6);
    ctx.fillStyle = '#3a2410';
    ctx.font = `bold 9px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('FREE', x, y - 6);
  }
}

function drawTurkey(ctx, turkey, time) {
  const t = turkey;
  if (t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) return; // hit flash
  const squash = t.grounded ? 1 + Math.sin(t.runPhase) * 0.03 : 1.06;
  const stretch = t.grounded ? 1 : 0.94;
  ctx.save();
  ctx.translate(t.x + t.width / 2, t.y + t.height);
  ctx.scale(stretch, squash);
  ctx.translate(-(t.x + t.width / 2), -(t.y + t.height));

  const bodyX = t.x + 30;
  const bodyY = t.y + 38;
  const legSwing = t.grounded ? Math.sin(t.runPhase) * 9 : 4;
  // Legs.
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bodyX - 6, bodyY + 14);
  ctx.lineTo(bodyX - 6 + legSwing, t.y + t.height);
  ctx.moveTo(bodyX + 8, bodyY + 14);
  ctx.lineTo(bodyX + 8 - legSwing, t.y + t.height);
  ctx.stroke();
  // Tail fan.
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(bodyX - 14, bodyY - 2);
    ctx.rotate(i * 0.42 - 0.5);
    ellipse(ctx, 0, -22, 7, 24);
    ctx.restore();
  }
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(bodyX - 14, bodyY - 2);
    ctx.rotate(i * 0.42 - 0.5);
    ellipse(ctx, 0, -22, 4.5, 19);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, bodyX, bodyY, 24, 20);
  ctx.fillStyle = '#a96f35';
  ellipse(ctx, bodyX + 4, bodyY + 3, 17, 14);
  // Wing, flapping on a jump.
  const flap = t.grounded ? Math.sin(t.runPhase * 1.4) * 3 : -8;
  ctx.fillStyle = '#6b4423';
  ctx.save();
  ctx.translate(bodyX - 2, bodyY - 2);
  ctx.rotate(flap * 0.06);
  ellipse(ctx, -6, 0, 13, 9, -0.4);
  ctx.restore();
  // Head, beak and wattle.
  const headX = bodyX + 20;
  const headY = bodyY - 20 + (t.ducking || t.hidden ? 8 : 0);
  ctx.fillStyle = '#c98f4e';
  circle(ctx, headX, headY, 11);
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 20, headY + 2);
  ctx.lineTo(headX + 8, headY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, headX + 6, headY + 9, 4, 7);
  ctx.fillStyle = '#2a1a0a';
  circle(ctx, headX + 4, headY - 3, 2.4);
  ctx.fillStyle = '#fff';
  circle(ctx, headX + 5, headY - 4, 1);
  ctx.restore();
}

function drawFarmer(ctx, farmer, time) {
  const f = farmer;
  const legSwing = Math.sin(f.runPhase) * 10;
  const search = f.state === 'search';
  const lunge = f.state === 'lunge';
  ctx.save();
  ctx.translate(f.x + f.width / 2, f.y + f.height);
  if (lunge) ctx.translate(6, 0);
  ctx.translate(-(f.x + f.width / 2), -(f.y + f.height));
  const bodyX = f.x + 24;
  const bodyY = f.y + 48;
  // Legs in overalls.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bodyX - 5, bodyY + 12);
  ctx.lineTo(bodyX - 5 + legSwing, f.y + f.height);
  ctx.moveTo(bodyX + 7, bodyY + 12);
  ctx.lineTo(bodyX + 7 - legSwing, f.y + f.height);
  ctx.stroke();
  // Red plaid shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(bodyX - 14, bodyY - 14, 30, 30);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bodyX - 14, bodyY - 4);
  ctx.lineTo(bodyX + 16, bodyY - 4);
  ctx.moveTo(bodyX - 14, bodyY + 6);
  ctx.lineTo(bodyX + 16, bodyY + 6);
  ctx.moveTo(bodyX - 2, bodyY - 14);
  ctx.lineTo(bodyX - 2, bodyY + 16);
  ctx.stroke();
  // Overalls straps.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(bodyX - 10, bodyY - 14, 5, 30);
  ctx.fillRect(bodyX + 6, bodyY - 14, 5, 30);
  // Head with straw hat.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, bodyX + 2, bodyY - 26, 11);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, bodyX + 2, bodyY - 33, 19, 5);
  ctx.fillStyle = '#c98f2e';
  ellipse(ctx, bodyX + 2, bodyY - 38, 11, 8);
  // Angry eyes, or a puzzled look while searching.
  ctx.fillStyle = '#2a1a0a';
  if (search) {
    circle(ctx, bodyX - 2, bodyY - 27, 2);
    circle(ctx, bodyX + 8, bodyY - 27, 2);
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bodyX + 3, bodyY - 18, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(bodyX - 6, bodyY - 33);
    ctx.lineTo(bodyX + 1, bodyY - 30);
    ctx.moveTo(bodyX + 11, bodyY - 33);
    ctx.lineTo(bodyX + 4, bodyY - 30);
    ctx.stroke();
    circle(ctx, bodyX - 2, bodyY - 26, 2);
    circle(ctx, bodyX + 8, bodyY - 26, 2);
  }
  // Pitchfork in hand.
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bodyX + 16, bodyY - 8);
  ctx.lineTo(bodyX + 26, bodyY - 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bodyX + 20, bodyY - 52);
  ctx.lineTo(bodyX + 32, bodyY - 52);
  ctx.moveTo(bodyX + 23, bodyY - 52);
  ctx.lineTo(bodyX + 23, bodyY - 42);
  ctx.moveTo(bodyX + 26, bodyY - 52);
  ctx.lineTo(bodyX + 26, bodyY - 42);
  ctx.moveTo(bodyX + 29, bodyY - 52);
  ctx.lineTo(bodyX + 29, bodyY - 42);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.shape === 'feather' || p.shape === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle ?? 0);
      ellipse(ctx, 0, 0, p.size, p.size * 0.45);
      ctx.restore();
    } else {
      circle(ctx, p.x, p.y, p.size);
    }
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, popups) {
  for (const p of popups) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    text(ctx, p.text, p.x, p.y, 20, p.color);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  const { score, best, world, turkey, farmer } = game;
  // Score, top left.
  ctx.textAlign = 'left';
  text(ctx, 'SCORE', 20, 26, 15, '#fff3cf', 'left');
  text(ctx, String(score).padStart(4, '0'), 20, 52, 30, '#ffffff', 'left');
  text(ctx, `BEST ${best}`, 20, 78, 13, '#fff3cf', 'left');
  // Distance and stage, top centre.
  text(ctx, `${Math.floor(world.distance)} m`, VIEW.width / 2, 40, 30, '#ffffff');
  text(ctx, world.stage.name, VIEW.width / 2, 66, 14, '#fff3cf');
  // Hearts, top right.
  for (let i = 0; i < 3; i += 1) {
    const x = VIEW.width - 34 - i * 36;
    const y = 40;
    ctx.fillStyle = i < turkey.hearts ? '#e0483e' : 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
  // Farmer danger bar: how close he is, and a warning when he closes in.
  const barWidth = 220;
  const barX = VIEW.width / 2 - barWidth / 2;
  const barY = 88;
  const danger = 1 - Math.min(1, farmer.gap / 210);
  ctx.fillStyle = 'rgba(40, 20, 10, 0.55)';
  ctx.fillRect(barX, barY, barWidth, 10);
  const gradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
  gradient.addColorStop(0, '#e0483e');
  gradient.addColorStop(1, '#5b8a3c');
  ctx.fillStyle = gradient;
  ctx.fillRect(barX, barY, barWidth * (1 - danger), 10);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(barX, barY, barWidth, 10);
  text(ctx, 'FARMER', barX - 8, barY + 5, 11, '#fff3cf', 'right');
  if (danger > 0.72) {
    const blink = Math.floor(game.time * 6) % 2 === 0;
    if (blink) text(ctx, "HE'S CLOSE!", VIEW.width / 2, 122, 18, '#ff5a4a');
  }
  if (turkey.hidden) text(ctx, 'HIDDEN!', VIEW.width / 2, 150, 22, '#bfe3a0');
  if (game.playTime < 4 && game.screen === 'play') {
    text(ctx, 'SPACE / CLICK jump · SPACE again to flap · DOWN to duck & hide', VIEW.width / 2, VIEW.height - 24, 15, 'rgba(255, 243, 207, 0.95)');
  }
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(40, 20, 5, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'GOBBLE', VIEW.width / 2, 108, 74, '#ffb03a');
  text(ctx, 'BREAKOUT', VIEW.width / 2, 178, 74, '#fff3cf');
  text(ctx, 'The Great Thanksgiving Escape', VIEW.width / 2, 232, 24, '#ffffff');
  text(ctx, "Don't become dinner.", VIEW.width / 2, 262, 17, '#ffe9a8');
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) text(ctx, 'PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 420, 24, '#ffffff');
  text(ctx, 'SPACE jump · SPACE again mid-air to flap · DOWN duck & hide behind hay', VIEW.width / 2, 458, 15, '#fff3cf');
  text(ctx, 'Dodge fences, knives and the oven · Grab corn & pie · Outrun the farmer to the gate', VIEW.width / 2, 482, 15, '#fff3cf');
  if (game.best > 0) text(ctx, `Best escape: ${game.best} m`, VIEW.width / 2, 512, 15, '#fff3cf');
  text(ctx, 'M sound · P pause', VIEW.width - 16, VIEW.height - 16, 12, 'rgba(255, 243, 207, 0.8)', 'right');
}

function drawEnd(ctx, game, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20, 40, 10, 0.55)' : 'rgba(40, 8, 4, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (escaped) {
    text(ctx, 'ESCAPED!', VIEW.width / 2, 130, 72, '#ffe27a');
    text(ctx, 'Pardon granted — you are free!', VIEW.width / 2, 196, 24, '#ffffff');
    text(ctx, 'The farmer is still looking for you.', VIEW.width / 2, 226, 16, '#fff3cf');
  } else {
    text(ctx, 'CAUGHT!', VIEW.width / 2, 130, 72, '#ff6a55');
    text(ctx, 'Dinner is served…', VIEW.width / 2, 196, 24, '#ffffff');
    text(ctx, 'The farmer got you this time.', VIEW.width / 2, 226, 16, '#fff3cf');
  }
  text(ctx, `SCORE ${game.score}    DISTANCE ${Math.floor(game.world.distance)} m`, VIEW.width / 2, 286, 24, '#ffffff');
  if (game.score >= game.best && game.score > 0) text(ctx, 'NEW BEST!', VIEW.width / 2, 322, 20, '#ffe27a');
  else text(ctx, `BEST ${game.best} m`, VIEW.width / 2, 322, 18, '#fff3cf');
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) text(ctx, 'Press R or CLICK to run again', VIEW.width / 2, 400, 22, '#ffffff');
}

function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(20, 20, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'PAUSED', VIEW.width / 2, VIEW.height / 2 - 10, 48, '#ffffff');
  text(ctx, 'Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 40, 18, '#fff3cf');
}

// The one entry point: draws the whole frame for the game's current screen.
export function drawGame(ctx, game) {
  const { world, turkey, farmer } = game;
  ctx.save();
  if (game.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawSky(ctx, world.stage, world.time);
  drawHills(ctx, world.stage, world.scrolled);
  drawGround(ctx, world.stage, world.scrolled);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, world, world.time);
  for (const pickup of world.pickups) drawPickup(ctx, pickup, world.time);
  drawFarmer(ctx, farmer, world.time);
  drawTurkey(ctx, turkey, world.time);
  drawParticles(ctx, world.particles);
  drawPopups(ctx, world.popups);
  ctx.restore();

  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'caught') drawEnd(ctx, game, false);
  else if (game.screen === 'escaped') drawEnd(ctx, game, true);
  else if (game.screen === 'paused') drawPaused(ctx, game);
  if (game.screen === 'play' || game.screen === 'paused') drawHud(ctx, game);
}
