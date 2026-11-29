// hud.js — in-run HUD and the three screens (title, caught/escaped end), all canvas text.
import { W, H, PAL, roundRect } from './art.js';

function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

// Run HUD: score, distance, lives, stage name, escape progress, farmer-gap danger meter.
export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,5,.72)';
  roundRect(ctx, 16, 14, 660, 58, 12);
  ctx.fill();
  text(ctx, `SCORE ${Math.floor(state.score)}`, 36, 52, 26, PAL.cream);
  text(ctx, `${Math.floor(state.distance)}m`, 300, 52, 26, PAL.straw);
  text(ctx, state.stage, 470, 52, 22, '#ffb27a');
  // hearts
  for (let i = 0; i < state.lives; i++) {
    text(ctx, '♥', 600 + i * 26, 52, 24, PAL.red, 'left');
  }

  // Escape progress bar: three stage ticks, fill = distance to freedom (1400m).
  const barX = 16, barY = 78, barW = 660, barH = 16;
  ctx.fillStyle = 'rgba(20,12,5,.72)';
  roundRect(ctx, barX, barY, barW, barH + 34, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2c1a';
  roundRect(ctx, barX + 10, barY + 6, barW - 20, 10, 5);
  ctx.fill();
  const prog = Math.min(1, state.distance / 1400);
  const fillW = (barW - 20) * prog;
  if (fillW > 4) {
    const pg = ctx.createLinearGradient(barX + 10, 0, barX + 10 + fillW, 0);
    pg.addColorStop(0, '#5f8f3a');
    pg.addColorStop(1, '#f2c33c');
    ctx.fillStyle = pg;
    roundRect(ctx, barX + 10, barY + 6, fillW, 10, 5);
    ctx.fill();
  }
  // stage tick marks
  for (const m of [400 / 1400, 900 / 1400]) {
    const x = barX + 10 + (barW - 20) * m;
    ctx.fillStyle = '#1d1206';
    ctx.fillRect(x - 1, barY + 4, 2, 14);
  }
  text(ctx, 'FARM', barX + 14, barY + 34, 13, '#9fb77a', 'left', '600');
  text(ctx, 'BARN', barX + 10 + (barW - 20) * 0.3, barY + 34, 13, '#d9b46a', 'center', '600');
  text(ctx, 'KITCHEN', barX + 10 + (barW - 20) * 0.65, barY + 34, 13, '#e09a5f', 'center', '600');
  text(ctx, `${Math.floor((1400 - state.distance) < 0 ? 0 : 1400 - state.distance)}m to freedom`, barX + barW - 16, barY + 34, 14, '#fff', 'right', '700');

  // Farmer-gap danger meter: right panel, red grows as the farmer closes in.
  const gx = 700, gy = 14, gw = 340, gh = 58;
  ctx.fillStyle = 'rgba(20,12,5,.72)';
  roundRect(ctx, gx, gy, gw, gh, 12);
  ctx.fill();
  text(ctx, 'FARMER', gx + 16, gy + 26, 15, '#cfc3ae', 'left', '700');
  const gap = state.farmerGap ?? 300;
  const close = Math.max(0, Math.min(1, 1 - (gap - 60) / 300));
  const meterX = gx + 16, meterY = gy + 34, meterW = gw - 32;
  ctx.fillStyle = '#3a2c1a';
  roundRect(ctx, meterX, meterY, meterW, 14, 6);
  ctx.fill();
  const mg = ctx.createLinearGradient(meterX, 0, meterX + meterW, 0);
  mg.addColorStop(0, '#5f8f3a');
  mg.addColorStop(0.5, '#f2c33c');
  mg.addColorStop(1, '#c7442e');
  ctx.fillStyle = mg;
  roundRect(ctx, meterX, meterY, meterW * close, 14, 6);
  ctx.fill();
  const label = close > 0.7 ? 'CORNERING!' : close > 0.4 ? 'SEEKING' : close > 0.15 ? 'SEEKING...' : 'HUNTING';
  text(ctx, `${label} · ${Math.floor(gap)}m`, meterX + 6, meterY + 11, 11, '#1d1206', 'left', '800');

  // Danger band: pulses when the farmer is nearly on top of the turkey.
  if (close > 0.72) {
    ctx.globalAlpha = 0.35 + Math.sin(performance.now() * 0.012) * 0.2;
    ctx.fillStyle = '#c7442e';
    ctx.fillRect(0, 0, W, 4);
    ctx.fillRect(0, H - 4, W, 4);
    ctx.globalAlpha = 1;
    text(ctx, '!', gx + gw - 18, gy + 26, 26, '#ff7a5e', 'center', '900');
  }
}

// Title screen: full scene with the turkey and farmer posed, big prompt.
export function drawTitle(ctx, t, best) {
  ctx.fillStyle = 'rgba(12,7,3,.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.straw;
  roundRect(ctx, W / 2 - 430, 92, 860, 150, 22);
  ctx.fill();
  text(ctx, 'TURKEY DASH', W / 2, 175, 84, PAL.ink, 'center', '900');
  text(ctx, 'Escape the farm before Thanksgiving dinner', W / 2, 300, 30, PAL.cream, 'center');
  text(ctx, 'SPACE / ↑ to jump · dodge the farmer, ovens and knives · grab corn', W / 2, 350, 24, '#ffd9a8', 'center', '500');
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE TO RUN', W / 2, 470, 44, '#fff', 'center', '800');
  ctx.globalAlpha = 1;
  if (best > 0) text(ctx, `Best escape: ${best}m`, W / 2, 545, 26, PAL.straw, 'center');
}

// End screen: caught (oven) or escaped (gate), with restart prompt.
export function drawEnd(ctx, state, t) {
  ctx.fillStyle = state.escaped ? 'rgba(20,40,10,.66)' : 'rgba(50,8,4,.66)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, state.escaped ? 'YOU ESCAPED!' : 'CAUGHT!', W / 2, 250, 92,
    state.escaped ? '#8ede63' : '#ff7a5e', 'center', '900');
  text(ctx, state.escaped
    ? 'The turkey slips through the gate into the autumn night.'
    : 'The farmer drags you back to the kitchen. Not tonight.',
    W / 2, 330, 28, PAL.cream, 'center', '500');
  text(ctx, `Distance ${Math.floor(state.distance)}m · Score ${Math.floor(state.score)} · Corn ${state.corn}`,
    W / 2, 400, 30, PAL.straw, 'center');
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE TO RUN AGAIN', W / 2, 520, 40, '#fff', 'center', '800');
  ctx.globalAlpha = 1;
}