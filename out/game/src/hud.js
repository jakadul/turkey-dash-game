// hud.js — in-run HUD and the three screens (title, caught/escaped end), all canvas text.
import { W, H, PAL, roundRect } from './art.js';

function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

// Run HUD: score, distance, lives, stage name.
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