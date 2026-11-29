// art.js — every pixel of Turkey Dash: farmyard/kitchen backdrops, turkey, farmer, hazards.
// All drawing is canvas primitives; no images, no fonts beyond the canvas stack.

export const W = 1280;
export const H = 720;

// Autumn palette shared by every scene.
export const PAL = {
  sky: '#2b1c0e',
  dusk: '#5a3312',
  ground: '#7a4a1c',
  straw: '#d9a441',
  cream: '#f6e7c8',
  red: '#c7442e',
  green: '#5f8f3a',
  ink: '#1d1206',
  oven: '#4a4f55',
  ovenGlow: '#ff8a3d',
  blood: '#a3241a',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The turkey: plump body, fanned tail, wattle, quick legs. `run` animates the stride.
export function drawTurkey(ctx, x, y, s, run, facing = 1, scared = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const bob = run ? Math.sin(run * 0.9) * 3 : 0;

  // legs
  ctx.strokeStyle = '#e8a83a';
  ctx.lineWidth = 5;
  const swing = run ? Math.sin(run * 0.9) * 14 : 0;
  for (const off of [-10, 10]) {
    const ph = off < 0 ? swing : -swing;
    ctx.beginPath();
    ctx.moveTo(off, -6 + bob);
    ctx.lineTo(off + ph * 0.6, 26 + bob);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(off + ph * 0.6, 26 + bob);
    ctx.lineTo(off + ph * 0.6 + 9, 30 + bob);
    ctx.stroke();
  }

  // tail fan
  ctx.fillStyle = '#8a4b1f';
  for (let i = -3; i <= 3; i++) {
    const a = -0.5 + i * 0.28;
    ctx.save();
    ctx.translate(-46, -46 + bob);
    ctx.rotate(a);
    roundRect(ctx, -6, -40, 12, 46, 6);
    ctx.fill();
    ctx.restore();
  }

  // body
  ctx.fillStyle = '#6d3a17';
  ctx.beginPath();
  ctx.ellipse(-4, -34 + bob, 44, 34, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // wing
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath();
  ctx.ellipse(6, -32 + bob, 24, 17, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // head + neck
  const headY = -76 + bob + (scared ? -6 : 0);
  ctx.fillStyle = '#6d3a17';
  ctx.beginPath();
  ctx.moveTo(24, -46 + bob);
  ctx.quadraticCurveTo(46, -60, 40, headY + 10);
  ctx.lineTo(22, headY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(40, headY, 17, 0, Math.PI * 2);
  ctx.fill();

  // wattle
  ctx.fillStyle = PAL.red;
  ctx.beginPath();
  ctx.moveTo(44, headY + 8);
  ctx.quadraticCurveTo(54, headY + 18, 46, headY + 26);
  ctx.quadraticCurveTo(40, headY + 18, 44, headY + 8);
  ctx.fill();

  // beak
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.moveTo(55, headY - 3);
  ctx.lineTo(74, headY + 3);
  ctx.lineTo(55, headY + 9);
  ctx.closePath();
  ctx.fill();

  // eye: wide when scared
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(44, headY - 5, scared ? 7 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(46, headY - 5, scared ? 3.5 : 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// The farmer: overalls, pitchfork, striding toward the turkey.
export function drawFarmer(ctx, x, y, s, run, facing = -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const bob = run ? Math.sin(run * 1.1) * 4 : 0;

  ctx.strokeStyle = '#2d5aa8';
  ctx.lineWidth = 9;
  const swing = run ? Math.sin(run * 1.1) * 16 : 8;
  ctx.beginPath();
  ctx.moveTo(-6, -70 + bob);
  ctx.lineTo(-10 - swing, -6 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -70 + bob);
  ctx.lineTo(10 + swing, -6 + bob);
  ctx.stroke();

  // torso / overalls
  ctx.fillStyle = '#2d5aa8';
  roundRect(ctx, -26, -140 + bob, 52, 74, 10);
  ctx.fill();
  // shirt
  ctx.fillStyle = '#c7442e';
  roundRect(ctx, -30, -152 + bob, 60, 34, 10);
  ctx.fill();

  // arms + pitchfork
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(18, -134 + bob);
  ctx.lineTo(56, -96 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(52, -180 + bob);
  ctx.lineTo(52, -40 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#c9ccd1';
  ctx.lineWidth = 5;
  for (const t of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(52 + t * 0.4, -178 + bob);
    ctx.lineTo(52 + t, -204 + bob);
    ctx.stroke();
  }

  // head, straw hat
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -176 + bob, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, -194 + bob, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, -20, -216 + bob, 40, 26, 8);
  ctx.fill();
  // angry brows
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -184 + bob);
  ctx.lineTo(-4, -179 + bob);
  ctx.moveTo(6, -179 + bob);
  ctx.lineTo(16, -184 + bob);
  ctx.stroke();
  ctx.restore();
}

// Oven hazard: a hungry stove with a glowing mouth.
export function drawOven(ctx, x, y, s, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = PAL.oven;
  roundRect(ctx, -70, -150, 140, 150, 14);
  ctx.fill();
  ctx.fillStyle = '#33383d';
  roundRect(ctx, -70, -150, 140, 34, 14);
  ctx.fill();
  ctx.fillStyle = '#9aa0a6';
  for (const kx of [-46, -16, 14, 44]) {
    ctx.beginPath();
    ctx.arc(kx, -133, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // door / glowing mouth
  ctx.fillStyle = open ? PAL.ovenGlow : '#20242a';
  roundRect(ctx, -56, -104, 112, 94, 10);
  ctx.fill();
  if (open) {
    ctx.fillStyle = '#ffd08a';
    ctx.beginPath();
    ctx.ellipse(0, -60, 40, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c7442e';
    ctx.lineWidth = 4;
    for (let i = -30; i <= 30; i += 15) {
      ctx.beginPath();
      ctx.moveTo(i, -100);
      ctx.lineTo(i + 6, -86);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#1d1206';
  ctx.lineWidth = 4;
  roundRect(ctx, -56, -104, 112, 94, 10);
  ctx.stroke();
  ctx.restore();
}

// Carving knife hazard: gleams as it flies.
export function drawKnife(ctx, x, y, s, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.fillStyle = '#dfe4ea';
  ctx.beginPath();
  ctx.moveTo(-46, -6);
  ctx.lineTo(30, -10);
  ctx.quadraticCurveTo(44, 0, 30, 10);
  ctx.lineTo(-46, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa0a6';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a3a1c';
  roundRect(ctx, -78, -8, 34, 16, 6);
  ctx.fill();
  ctx.restore();
}

// Corn pickup: the reward that pulls the turkey forward.
export function drawCorn(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 5);
  ctx.scale(s, s);
  ctx.fillStyle = '#4f7a2e';
  ctx.beginPath();
  ctx.ellipse(-10, 0, 8, 20, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, 0, 8, 20, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c33c';
  roundRect(ctx, -8, -18, 16, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#c79a22';
  ctx.lineWidth = 2;
  for (let gy = -14; gy <= 14; gy += 7) {
    ctx.beginPath();
    ctx.moveTo(-6, gy);
    ctx.lineTo(6, gy);
    ctx.stroke();
  }
  ctx.restore();
}

// Backdrop: farmyard (start) morphing to kitchen (far distance).
export function drawWorld(ctx, distance, t) {
  const kitchen = Math.min(1, Math.max(0, (distance - 550) / 900));
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, kitchen > 0.5 ? '#1c1a20' : '#3a2410');
  g.addColorStop(1, kitchen > 0.5 ? '#2c221a' : PAL.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // parallax hills / kitchen tiles
  ctx.fillStyle = kitchen > 0.5 ? '#3b332b' : '#4a6b2a';
  const scroll = (distance * 0.35) % 400;
  for (let i = -1; i < 5; i++) {
    const x = i * 400 - scroll;
    ctx.beginPath();
    ctx.moveTo(x, 460);
    ctx.quadraticCurveTo(x + 200, 340, x + 400, 460);
    ctx.fill();
  }

  // ground band
  ctx.fillStyle = kitchen > 0.5 ? '#5c4a38' : '#6d4a20';
  ctx.fillRect(0, 540, W, H - 540);
  // floor boards / fence posts
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  ctx.lineWidth = 3;
  const postScroll = (distance * 0.9) % 160;
  for (let i = -1; i < 9; i++) {
    const x = i * 160 - postScroll;
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // moon / lamp
  ctx.fillStyle = kitchen > 0.5 ? '#ffd08a' : '#f4e6c0';
  ctx.beginPath();
  ctx.arc(kitchen > 0.5 ? 1130 : 1050, 120, 44, 0, Math.PI * 2);
  ctx.fill();

  // drifting straw / steam
  ctx.fillStyle = 'rgba(246,231,200,.35)';
  for (let i = 0; i < 14; i++) {
    const sx = (i * 97 + t * 24) % W;
    const sy = 180 + ((i * 53 + Math.sin(t + i) * 16) % 240);
    ctx.fillRect(sx, sy, 3, 3);
  }

  // stage banner
  ctx.fillStyle = kitchen > 0.5 ? 'rgba(255,138,61,.16)' : 'rgba(217,164,65,.14)';
  ctx.fillRect(0, 0, W, 6);
}