// main.js — boot, input, state machine (title → run → end), render loop.
import { W, H, PAL, drawWorld, drawTurkey, drawFarmer, drawOven, drawKnife, drawCorn, roundRect } from './art.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { newRun, updateRun, jump, GROUND_Y } from './game.js';
import { sfxJump, sfxCorn, sfxHit, sfxSpotted, sfxEscape, startMusic, stopMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let mode = 'title';          // 'title' | 'run' | 'end'
let run = newRun();
let best = Number(localStorage.getItem('turkeydash.best') || 0);
let last = performance.now();
let titleTime = 0;
let coyote = 0;
let flash = 0;               // red vignette after a hit

// Input: space/up jump (or start/restart), click taps too.
function press() {
  if (mode === 'title') { startRun(); return; }
  if (mode === 'end') { startRun(); return; }
  if (jump(run, coyote)) { sfxJump(); }
}
function startRun() {
  run = newRun();
  mode = 'run';
  coyote = 0;
  flash = 0;
  startMusic();
}

addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (!e.repeat) press();
  }
});
canvas.addEventListener('pointerdown', () => press());

function endRun(result) {
  mode = 'end';
  stopMusic();
  if (result === 'escaped') sfxEscape(); else sfxHit();
  if (run.distance > best) {
    best = Math.floor(run.distance);
    localStorage.setItem('turkeydash.best', String(best));
  }
}

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  titleTime += dt;
  flash = Math.max(0, flash - dt);

  if (mode === 'run') {
    coyote = run.turkey.onGround ? 0.09 : Math.max(0, coyote - dt);
    const ev = updateRun(run, dt, {});
    if (ev === 'escaped' || ev === 'caught') endRun(ev);
    else if (ev === 'hit') { sfxHit(); flash = 0.5; }
    else if (ev === 'corn') sfxCorn();
    // farmer closing in = spotted feedback
    // farmer closing in = spotted feedback, one beep per closing event
    const closing = run.farmer.gap < 170 && run.farmer.spotted <= 0;
    if (closing && !run.spottedSaid) { sfxSpotted(); run.spottedSaid = true; }
    if (!closing && run.farmer.gap > 210) run.spottedSaid = false;
  }

  drawScene(now / 1000);
  requestAnimationFrame(frame);
}

function drawScene(t) {
  drawWorld(ctx, mode === 'run' ? run.distance : 120, t);

  if (mode === 'title') {
    // posed scene: turkey at center-left, farmer charging in
    drawFarmer(ctx, 940, GROUND_Y, 1.05, t * 4, -1);
    drawTurkey(ctx, 560, GROUND_Y, 1.25, 0, 1, 1);
    drawTitle(ctx, t, best);
    return;
  }

  // world actors during run/end
  for (const p of run.pickups) drawCorn(ctx, p.x, p.y, 1, t);
  for (const h of run.hazards) {
    if (h.kind === 'oven') drawOven(ctx, h.x, h.y, 1, !h.hit);
    else drawKnife(ctx, h.x, h.y, 1, h.angle ?? 0);
  }
  if (mode === 'run') {
    // finish gate
    // gate sits (1400 - distance) meters ahead of the turkey, one meter = 1/PX_PER_M px
    const gateX = run.turkey.x + (1400 - run.distance) / 0.09;
    if (run.distance > 1280 && gateX < W + 300) drawGate(gateX);
  }
  drawFarmer(ctx, run.farmer.x + 60, run.farmer.y, 1.0, run.farmer.anim, makeFacing(run.farmer.x));
  // invulnerability blink
  if (!(run.invuln > 0 && Math.floor(run.invuln * 12) % 2)) {
    drawTurkey(ctx, run.turkey.x, run.turkey.y, 1.0, run.turkey.onGround ? 0 : 6, 1, run.turkey.scared > 0 ? 1 : 0);
  }
  drawHud(ctx, run);

  // spotted warning
  if (run.farmer.gap < 190) {
    ctx.globalAlpha = 0.75;
    textCenter('!', run.turkey.x + 10, run.turkey.y - 130, 54, PAL.red);
    ctx.globalAlpha = 1;
  }
  if (flash > 0) {
    ctx.fillStyle = `rgba(163,36,26,${flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (mode === 'end') drawEnd(ctx, run, t);
}

function makeFacing(x) { return x > 60 ? -1 : 1; }

function textCenter(str, x, y, size, color) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(str, x, y);
}

// The escape gate the turkey must clear to win.
function drawGate(x) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 14, 300, 28, 320);
  ctx.fillRect(x + 150, 300, 28, 320);
  ctx.fillStyle = PAL.straw;
  roundRect(ctx, x - 30, 270, 220, 44, 8);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + 80, 300);
}

requestAnimationFrame(frame);