'use strict';
// =====================================================================================================================
// Mission 9 upgrade 2026-12: BELLOWS, the old steam organ of the Whistle Works, a mini-boss in the tunnel's second half
// (lock at the tunnel entrance + 660, the organ at + 1000, the second musical grate in front of it). WARNING and its own
// waltz. Three rings of its brass bell, kept through a continue; one heart after ring 2.
//   STEAM PIPE  a pipe toots, its cap lifts; a ring of steam 50 px wide where the hero stands, STEP OUT! and a bar that
//               fills for 60 frames, then a steam column for 30. A charging TOPS is safe.
//   DO, MI, SOL three dashed rings 30 px wide with 40 px gaps round the hero for 60 frames, a note ball over three
//               pipes; then the balls drop onto them 20 frames apart and burst into steam. Stand in a gap.
//   HIGH NOTE   before the third ring the bell door climbs the pipes to 75 px and the grate in front puffs and plays:
//               RIDE THE STEAM TO THE BELL! (a real lift on foot), or shoot it from the floor with Up + X.
// The grate stays quiet during the fight until HIGH NOTE. The egg cart waits behind a steam valve past the exit; when
// the organ goes quiet the valve opens (level9.js).
// =====================================================================================================================
{
const A = DerbyArt, L = LEVELS[8], T = DerbyTunnel;
const AT = T.entrance + 660, ORGAN = AT + 340, GRATE = T.entrance + 795;
const BO = { IDLE: 50, PIPE: 60, COLUMN: 30, NOTES: 60, NOTE_GAP: 20, FALL: 16, OPEN: 190, CLIMB: 40, HIGH_OPEN: 330, BELL_UP: 75 };
const PLAN = [['pipe', 'notes', 'open'], ['notes', 'open'], ['pipe', 'notes', 'high']];
const go = (e, s) => { e.state = s; e.st = 0; };
const charging = p => !!(p.ride && p.ride.charge > 0);
const hurt = p => { if (!p.dead && !charging(p)) hurtPlayer(p); };
const NOTE = [523.25, 659.25, 783.99];
const bellPos = e => {
  const gy = e.gy, up = e.state === 'high' ? Math.min(1, e.st / BO.CLIMB) * (BO.BELL_UP - 28) : 0;
  return { x: e.x, y: gy - 28 - up };
};
function ring(x, y, w, c) {
  const r = w / 2;
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = A.ink; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.strokeStyle = A.ink; ctx.lineWidth = 4; ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, b = (i + 0.6) / 14 * Math.PI * 2;
    A.line(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.34, x + Math.cos(b) * r, y + Math.sin(b) * r * 0.34, 2, i % 2 ? A.cream : c);
  }
}
function steam(x, gy, w, t) {
  ctx.globalAlpha = 0.75;
  for (let yy = gy - 4; yy > gy - 120; yy -= 8) { const k = w / 2 + ((yy + t * 3) % 14) / 2; R(x - k, yy, k * 2, 6, '#cfede5'); }
  ctx.globalAlpha = 1;
}

ENEMY_TYPES.bellows = {
  hp: 3, boss: true, bossName: 'BELLOWS', contact: 'none',
  // The organ counts as a flyer only while its bell is up at HIGH NOTE (read when a hero or the test bot aims up).
  get flying() { return G.enemies.some(o => o.type === 'bellows' && !o.dead && o.state === 'high'); },
  box(e) { const b = bellPos(e); return { x: b.x - 14, y: b.y - 16, w: 28, h: 30 }; },
  make(e) {
    // e.x is the bell door's x (the organ's front); the cabinet stands 30 px behind it
    e.x = ORGAN - 30; e.gy = groundAt(ORGAN); e.y = e.gy;
    Object.assign(e, { state: 'wait', st: 0, step: 0, notes: [], steamAt: null, pipe: 0, pump: 0 });
  },
  update(e) {
    const p = G.p, r = e.max - e.hp; e.st++; e.pump += e.state === 'wait' ? 0.04 : 0.1;
    // The bot and a hero aiming up both read the bell where it is; the organ itself stands on the floor.
    e.y = e.state === 'high' ? bellPos(e).y + 10 : e.gy;
    for (const n of e.notes) {
      n.t++;
      if (n.t === BO.FALL) {
        n.done = true;
        if (Math.abs(p.x - n.x) < 14 && p.y > groundAt(n.x) - 40) hurt(p);
        sparks(n.x, groundAt(n.x) - 6, 6, '#cfede5'); Snd.tone('sine', n.f, n.f * 0.98, 0.18, 0.1);
      }
    }
    e.notes = e.notes.filter(n => n.t < BO.FALL + 24);
    if (e.state === 'wait') {
      if (G.warnT <= 0 && e.st >= BO.IDLE) next(e);
    } else if (e.state === 'pipe') {
      if (e.st === 1) { e.steamAt = clamp(p.x, AT + 30, ORGAN - 70); e.pipe = (e.pipe + 2) % 5; Snd.tone('triangle', 392, 784, 0.5, 0.1); }
      if (e.st === BO.PIPE) Snd.noise(0.5, 0.14, 1600);
      if (e.st >= BO.PIPE && e.st < BO.PIPE + BO.COLUMN && Math.abs(p.x - e.steamAt) < 23) hurt(p);
      if (e.st >= BO.PIPE + BO.COLUMN + 10) { e.steamAt = null; next(e); }
    } else if (e.state === 'notes') {
      if (e.st === 1) {
        const c = clamp(p.x, AT + 95, ORGAN - 130);
        e.rings = [c - 70, c, c + 70];
        NOTE.forEach((f, i) => Snd.tone('triangle', f, f, 0.18, 0.1, i * 0.2));
      }
      for (let i = 0; i < 3; i++) if (e.st === BO.NOTES + i * BO.NOTE_GAP)
        e.notes.push({ x: e.rings[i], sx: e.x + 2 + i * 14, t: 0, f: NOTE[i] });
      if (e.st >= BO.NOTES + 2 * BO.NOTE_GAP + BO.FALL + 12) { e.rings = null; next(e); }
    } else if (e.state === 'open') {
      if (e.st === 1) Snd.tone('sine', 784, 784, 0.3, 0.1);
      if (e.st >= BO.OPEN) { e.step = 0; next(e); }
    } else if (e.state === 'high') {
      if (e.st === BO.CLIMB) Snd.tone('triangle', 523, 1046, 0.5, 0.1);
      if (e.st >= BO.CLIMB + BO.HIGH_OPEN) { e.step = 0; next(e); }
    } else if (e.state === 'rung') {
      if (e.st >= 70) { e.step = 0; next(e); }
    }
    function next(e) {
      const plan = PLAN[Math.min(r, 2)];
      go(e, plan[e.step % plan.length]); e.step++;
    }
  },
  shield(e) {
    const open = e.state === 'open' || (e.state === 'high' && e.st >= BO.CLIMB);
    if (!open) { Snd.tone('square', 220, 200, 0.05, 0.04); return 0; }
    const r = e.max - e.hp + 1, b = bellPos(e);
    DerbyMachines.chime(r - 1); sparks(b.x, b.y, 10, A.brass);
    if (r === 2) dropItem('heart', e.x - 40, e.gy - 30, -1);
    go(e, 'rung'); e.step = 0;
    Derby.remember(e); return 1;
  },
  hint(e) {
    if (e.state === 'pipe') return e.st < BO.PIPE ? 'STEP OUT OF THE STEAM RING!' : 'STEAM!';
    if (e.state === 'notes') return 'DO, MI, SOL: STAND IN A GAP!';
    if (e.state === 'open') return 'SHOOT THE BRASS BELL!';
    if (e.state === 'high') return e.st < BO.CLIMB ? 'HIGH NOTE!' : 'RIDE THE STEAM TO THE BELL!  OR UP + X';
    return 'LISTEN TO THE ORGAN';
  },
  marks(e) {
    if (e.state === 'pipe' && e.steamAt != null) {
      const gy = groundAt(e.steamAt);
      if (e.st < BO.PIPE) {
        ring(e.steamAt, gy - 1, 50, A.mint);
        const w = 70, x = clamp(e.steamAt, G.cam.x + w / 2 + 3, G.cam.x + W - w / 2 - 3), y = gy - 62;
        RO(x - w / 2, y, w, 15, A.ink); text('STEP OUT!', x, y + 3, A.cream, 1, 'center', null);
        R(x - w / 2 + 2, y + 12, (w - 4) * e.st / BO.PIPE, 2, A.brass);
      } else if (e.st < BO.PIPE + BO.COLUMN) steam(e.steamAt, gy, 22, e.st);
    }
    if (e.state === 'notes' && e.rings) {
      e.rings.forEach((x, i) => { if (e.st < BO.NOTES + i * BO.NOTE_GAP + BO.FALL) ring(x, groundAt(x) - 1, 30, A.red); });
      const x = e.rings[1], y = groundAt(x) - 58;
      RO(x - 52, y, 104, 15, A.ink); text('DO, MI, SOL!', x, y + 3, A.cream, 1, 'center', null);
      if (e.st < BO.NOTES) R(x - 50, y + 12, 100 * e.st / BO.NOTES, 2, A.brass);
    }
  },
  draw(e) { paintGlintPieces(e, () => drawOrgan(e)); }
};
function drawOrgan(e) {
  {
    const x = Math.round(e.x) + 30, gy = e.gy, tell = e.state === 'pipe' || e.state === 'notes' || (e.state === 'high' && e.st < BO.CLIMB);
    // four brass wheels
    for (const dx of [-36, -14, 14, 36]) A.wheel(x + dx, gy - 7, 7, e.t / 20);
    // the cabinet
    RO(x - 45, gy - 72, 90, 60, A.wood); R(x - 42, gy - 69, 84, 3, '#8a5a48');
    for (const dx of [-38, -8, 22]) { RO(x + dx, gy - 62, 22, 34, A.teal); R(x + dx + 2, gy - 60, 18, 2, A.mint); }
    // five brass pipes in a fan
    for (let i = 0; i < 5; i++) {
      const px = x - 30 + i * 15, h = 30 + [0, 10, 18, 10, 0][i] + 6, lean = (i - 2) * 3;
      const cap = (e.state === 'pipe' && e.pipe === i && e.st < BO.PIPE) ? 4 : 0;
      A.line(px, gy - 72, px + lean, gy - 72 - h, 9, A.ink); A.line(px, gy - 72, px + lean, gy - 72 - h, 6, A.brass);
      A.line(px - 1, gy - 74, px - 1 + lean, gy - 70 - h, 1, A.cream);
      RO(px + lean - 6, gy - 76 - h - cap, 12, 4, A.ink);
      // steam puffs in time with its waltz
      const f = (G.t + i * 12) % 36;
      ctx.globalAlpha = (1 - f / 36) * 0.5; A.disk(px + lean, gy - 80 - h - f * 0.6, 2 + f * 0.08, '#cfede5'); ctx.globalAlpha = 1;
    }
    // dial eyes, yellow at a tell
    for (const dx of [-14, 14]) { A.disk(x + dx, gy - 44, 8, A.ink); A.disk(x + dx, gy - 44, 6, tell ? '#ffe276' : A.mint); A.line(x + dx, gy - 44, x + dx + Math.cos(e.t / 9) * 5, gy - 44 + Math.sin(e.t / 9) * 5, 2, A.ink); }
    // the red leather bellows pumping at its side, the wind-up key on its back
    const pump = Math.sin(e.pump) * 5;
    A.shape([[x + 45, gy - 60], [x + 58 + pump, gy - 50], [x + 45, gy - 40], [x + 58 + pump, gy - 30], [x + 45, gy - 20]], A.red);
    A.line(x + 45, gy - 60, x + 58 + pump, gy - 50, 1, A.ink); A.line(x + 45, gy - 40, x + 58 + pump, gy - 30, 1, A.ink);
    A.key(x + 50, gy - 74, e.t);
    // the brass bell door in front; at HIGH NOTE the bell climbs the pipes on a rail
    const b = bellPos(e), open = e.state === 'open' || (e.state === 'high' && e.st >= BO.CLIMB);
    if (e.state === 'high') { A.line(b.x, gy - 28, b.x, b.y, 3, A.ink); A.line(b.x, gy - 28, b.x, b.y, 1, A.brass); }
    if (open) { A.disk(b.x, b.y - 8, 5, A.brass); A.disk(b.x, b.y - 8, 2, A.ink); A.bell(b.x, b.y + 8, e.t / 6);
      const y = b.y - 32; RO(b.x - 19, y, 38, 12, A.ink); text('RING!', b.x, y + 3, A.cream, 1, 'center', null);
    } else { RO(b.x - 12, b.y - 11, 24, 18, '#36515a'); R(b.x - 9, b.y - 9, 18, 2, '#90b8a7'); for (let i = 0; i < 3; i++) R(b.x - 7 + i * 6, b.y - 2, 3, 2, A.brass); }
    // the note balls falling onto their rings
    for (const n of e.notes) {
      if (n.t >= BO.FALL) continue;
      const k = n.t / BO.FALL, sy = gy - 120, ty = groundAt(n.x) - 6;
      const bx = n.sx + (n.x - n.sx) * k, by = sy + (ty - sy) * k * k - Math.sin(k * Math.PI) * 20;
      A.disk(bx, by, 6, A.ink); A.disk(bx, by, 4, ['#ff8a5c', '#ffe276', '#8fe3ff'][NOTE.indexOf(n.f)]);
    }
    // before they drop, one note ball sits over each of three pipes
    if (e.state === 'notes' && e.st < BO.NOTES + 2 * BO.NOTE_GAP) for (let i = 0; i < 3; i++) {
      if (e.st >= BO.NOTES + i * BO.NOTE_GAP) continue;
      const bx = x - 28 + i * 14, by = gy - 120 + Math.sin((G.t + i * 10) / 8) * 2;
      A.disk(bx, by, 6, A.ink); A.disk(bx, by, 4, ['#ff8a5c', '#ffe276', '#8fe3ff'][i]);
    }
  }
}
ENEMY_TYPES.bellows.onKill = function (e) {
    addScore(1500, e.x, e.gy - 100); debris(e.x, e.gy - 60, 14, A.brass); sparks(e.x, e.gy - 80, 12, '#cfede5');
    Derby.organQuiet();
};

// The grate in front of the organ stays quiet in the fight until HIGH NOTE; then it plays every second and lifts a
// walking hero about 60 px (a lift of its own here, so the engine's short-hop rule and the other missions are untouched).
T.hooks.mute = i => i === 1 && G.enemies.some(e => e.type === 'bellows' && !e.dead && e.active && e.state !== 'high');
T.hooks.lift = i => i === 1 && G.enemies.some(e => e.type === 'bellows' && !e.dead && e.active && e.state === 'high');
const baseBefore = L.beforePlayerUpdate;
L.beforePlayerUpdate = function () {
  if (baseBefore) baseBefore();
  const p = G.p;
  if (p.steamLift > 0) { p.steamLift--; if (!p.ride && !p.dead) { p.vy = Math.min(p.vy, -3.3); p.onGround = false; } }
};
const baseOverlay = L.drawOverlay;
L.drawOverlay = function (cx) {
  if (baseOverlay) baseOverlay.call(this, cx);
  const e = G.enemies.find(o => o.type === 'bellows' && o.active && !o.dead);
  if (!e) return;
  ctx.save(); ctx.translate(-cx, 0); ENEMY_TYPES.bellows.marks(e); ctx.restore();
};
globalThis.DerbyBellows = { AT, ORGAN, GRATE };
}
