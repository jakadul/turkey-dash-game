// game.js — one run of Turkey Dash: turkey physics, farmer chase AI, hazard waves, corn, stages.
import { W, H, PAL } from './art.js';

export const GROUND_Y = 600;          // where feet land
const JUMP_V = -900;           // launch velocity: clears the oven with margin
const GRAVITY = 2100;          // px/s^2
const BASE_SPEED = 330;        // world scroll px/s
const MAX_SPEED = 640;
const PX_PER_M = 0.09;         // distance meters gained per world pixel traveled

export const STAGES = [
  { name: 'FARMYARD', until: 400, ovenRate: 0, knifeRate: 0 },
  { name: 'BARN ROW', until: 900, ovenRate: 0.00055, knifeRate: 0 },
  { name: 'KITCHEN', until: Infinity, ovenRate: 0.0007, knifeRate: 0.00075 },
];

export function newRun() {
  return {
    phase: 'run',
    turkey: { x: 340, y: GROUND_Y, vy: 0, onGround: true, scared: 0, anim: 0 },
    farmer: { x: 120, y: GROUND_Y, gap: 220, anim: 0, spotted: 0 },
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    lives: 3,
    corn: 0,
    hazards: [],   // {kind:'oven'|'knife', x, y, ...}
    pickups: [],   // {x, y}
    invuln: 0,
    spawnTimer: 900,
    stageIdx: 0,
    stage: STAGES[0].name,
    escaped: false,
    trail: [],
    spottedSaid: false,
    farmerGap: 220,
  };
}

function stageFor(distance) {
  for (let i = 0; i < STAGES.length; i++) if (distance < STAGES[i].until) return i;
  return STAGES.length - 1;
}

// Jump with coyote time so a near-edge press still answers.
export function jump(run, coyote) {
  const t = run.turkey;
  if (t.onGround || coyote > 0) {
    t.vy = JUMP_V;
    t.onGround = false;
    coyote = 0;
    return true;
  }
  return false;
}

// Farmer AI: chases hard when spotted, drifts back otherwise — never unfair for long.
export function updateRun(run, dt, inputs) {
  const { turkey, farmer } = run;
  run.speed = Math.min(MAX_SPEED, BASE_SPEED + run.distance * 0.06 + (run.corn * 6));
  run.distance += run.speed * dt * PX_PER_M;
  run.stageIdx = stageFor(run.distance);
  run.stage = STAGES[run.stageIdx].name;

  // turkey vertical physics
  turkey.vy += GRAVITY * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= GROUND_Y) {
    turkey.y = GROUND_Y;
    turkey.vy = 0;
    turkey.onGround = true;
  }
  turkey.anim += dt * (run.speed / 40);
  turkey.scared = Math.max(0, turkey.scared - dt);

  // farmer closes the gap while spotted, relaxes otherwise
  const want = farmer.spotted > 0 ? 130 : 250;
  const pull = (farmer.gap - want) * dt * (farmer.spotted > 0 ? 2.4 : 0.7);
  farmer.gap -= pull;
  farmer.x = Math.min(300, Math.max(-60, farmer.x + pull));
  farmer.anim += dt * (run.speed / 34);
  farmer.spotted = Math.max(0, farmer.spotted - dt);
  run.farmerGap = farmer.gap;
  if (farmer.gap < 150) farmer.spotted = Math.max(farmer.spotted, 0.6);

  // farmer catches: lives lost, brief invulnerability, farmer pushed back
  run.invuln = Math.max(0, run.invuln - dt);
  if (farmer.gap < 60 && run.invuln === 0) {
    run.lives -= 1;
    run.invuln = 1.6;
    farmer.gap = 340;
    farmer.x = 100;
    turkey.scared = 1;
    run.score = Math.max(0, run.score - 60);
    if (run.lives <= 0) return 'caught';
  }

  // hazard spawning by stage
  run.spawnTimer -= dt * 1000;
  const st = STAGES[run.stageIdx];
  if (run.spawnTimer <= 0) {
    const roll = Math.random();
    if (roll < st.ovenRate * 900 && st.ovenRate > 0) {
      run.hazards.push({ kind: 'oven', x: W + 140, y: GROUND_Y, hit: false });
    } else if (roll < (st.ovenRate + st.knifeRate) * 900 && st.knifeRate > 0) {
      run.hazards.push({
        kind: 'knife', x: W + 60, y: 360 + Math.random() * 120,
        vy: 380 + Math.random() * 180, spin: (Math.random() - 0.5) * 3, hit: false,
      });
    } else if (Math.random() < 0.5) {
      run.pickups.push({ x: W + 40, y: GROUND_Y - 90 - Math.random() * 60 });
    }
    run.spawnTimer = 750 - Math.min(300, run.distance * 0.18) + Math.random() * 450;
  }

  // move hazards with the world; knives fall
  const tx = turkey.x, ty = turkey.y;
  for (const h of run.hazards) {
    h.x -= run.speed * dt;
    if (h.kind === 'knife') { h.y += h.vy * dt; h.angle = (h.angle ?? 0) + h.spin * dt; }
    if (h.hit) continue;
    const box = h.kind === 'oven'
      ? { left: h.x - 60, right: h.x + 60, top: h.y - 130, bottom: h.y }
      : { left: h.x - 40, right: h.x + 40, top: h.y - 24, bottom: h.y + 24 };
    const body = { left: tx - 34, right: tx + 34, top: ty - 95, bottom: ty };
    const overlaps = body.right > box.left && body.left < box.right
      && body.bottom > box.top && body.top < box.bottom;
    if (overlaps) {
      h.hit = true;
      if (run.invuln === 0) {
        run.lives -= 1;
        run.invuln = 1.4;
        turkey.scared = 1;
        farmer.spotted = 1.4;
        if (run.lives <= 0) return 'caught';
        return 'hit';
      }
    }
  }
  run.hazards = run.hazards.filter((h) => h.x > -220 && h.y < H + 80);

  // corn pickups
  for (const p of run.pickups) {
    p.x -= run.speed * dt;
    if (!p.taken && Math.hypot(p.x - tx, p.y - (ty - 40)) < 56) {
      p.taken = true;
      run.corn += 1;
      run.score += 50;
      farmer.gap += 26;          // a snack buys breathing room
      return 'corn';
    }
  }
  run.pickups = run.pickups.filter((p) => p.x > -60 && !p.taken);

  run.score += run.speed * dt * 0.04;

  // escape: clear the finish gate at 1400m
  if (run.distance >= 1400) {
    run.escaped = true;
    return 'escaped';
  }
  return null;
}