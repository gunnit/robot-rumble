// Composes the two proposal sheets from the seven rendered frames (see notes.md for the render commands):
//   proposal-sheet-1-robots.png   the five new toy robots and where they live
//   proposal-sheet-2-king.png     the Jack-in-the-Box King's new show in three acts
//   node proposals/level10-more/sheet.mjs        (from the game folder)
// Lettered in the game's own 5x7 pixel font: the glyph table and text() are read from proposals/level5/sheet.mjs.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), require = createRequire(path.join(ROOT, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const src5 = fs.readFileSync(path.join(ROOT, 'proposals/level5/sheet.mjs'), 'utf8');
const { text } = new Function(src5.slice(src5.indexOf('const GLYPHS'), src5.indexOf('const FRAMES')) + '; return { text };')();
const L = path.join(ROOT, 'proposals/level10-more');
const FW = 960, FH = 540, M = 24, CAP = 76, HEAD = 96, Wd = M * 3 + FW * 2;
const fit = (s, px, sc = 2) => { if (s.length * 6 * sc > px) throw new Error('too long by ' + (s.length - Math.floor(px / (6 * sc))) + ': ' + s); return s; };
const YEL = '#ffe066', GRN = '#8be0a8', PNK = '#ff8ad0', BLU = '#a8bee4', WHT = '#ffffff';

async function sheet(file, title, sub, Ht, paint) {
  const cv = createCanvas(Wd, Ht), g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#0c1030'; g.fillRect(0, 0, Wd, Ht);
  text(g, title, M, 22, YEL, 5);
  text(g, sub, M, 70, BLU, 2);
  const frame = async (key, x, y, cap, lines) => {
    g.drawImage(await loadImage(path.join(L, key + '.png')), x, y, FW, FH);
    g.strokeStyle = '#3d4a8a'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
    text(g, cap, x, y + FH + 8, YEL, 2);
    text(g, fit(lines[0], FW), x, y + FH + 30, WHT, 2); text(g, fit(lines[1], FW), x, y + FH + 50, GRN, 2);
  };
  const blocks = (x, y) => (h, c, ls) => { text(g, h, x, y, c, 3); y += 32; for (const l of ls) { text(g, fit(l, FW), x, y, WHT, 2); y += 20; } y += 14; return y; };
  await paint(g, frame, blocks);
  fs.writeFileSync(path.join(L, file), cv.toBuffer('image/png'));
  console.log('wrote', file, Wd, Ht);
}
const X1 = M, X2 = M * 2 + FW, SUB = ': MOCK SCREENSHOTS PAINTED BY THE REAL GAME ENGINE. NOTHING IS BUILT YET.';

// ------------------------------------------------------------------------------------------------- 1: the toy robots
const CAST_H = 244;
await sheet('proposal-sheet-1-robots.png', 'MISSION 10: FIVE NEW TOY ROBOTS', 'PROPOSAL, PART 1 OF 2' + SUB, HEAD + CAST_H + M + (FH + CAP) * 2 + M, async (g, frame, blocks) => {
  const cast = await loadImage(path.join(L, 'cast.png'));
  g.drawImage(cast, 0, FH - CAST_H, FW, CAST_H, X1, HEAD, FW, CAST_H);
  g.strokeStyle = '#3d4a8a'; g.lineWidth = 2; g.strokeRect(X1 - 1, HEAD - 1, FW + 2, CAST_H + 2);
  let y = HEAD + 2;
  for (const [n, c, a, b] of [
    ['SKID', '#78a4ec', 'THE WIND-UP PENGUIN. HE SLIDES ON HIS BELLY, FAR ON THE ICE.', 'JUMP OVER HIM.'],
    ['NESTY', '#f8846a', 'THREE DOLLS IN ONE. BEAT ONE AND A SMALLER, FASTER ONE HOPS OUT.', 'KEEP SHOOTING.'],
    ['SIR SNAP', YEL, 'THE NUTCRACKER GUARD. HE SPITS A WALNUT AT HEAD HEIGHT.', 'DUCK, OR SHOOT THE WALNUT.'],
    ['POPPET', '#c8a4f4', 'A SURPRISE BOX. IT RATTLES, THEN A BOXING GLOVE PUNCHES OUT.', 'STEP BACK, AND SHOOT IT WHILE IT IS OPEN.'],
    ['TINKER', '#66ccba', 'THE LITTLE MECHANIC. HIS BIG KEY WINDS BEATEN ROBOTS UP AGAIN.', 'SHOOT HIM FIRST.']
  ]) { text(g, n, X2, y, c, 3); text(g, fit(a, FW - 160), X2 + 160, y - 1, WHT, 2); text(g, fit(b, FW - 160), X2 + 160, y + 19, GRN, 2); y += 49; }
  const r2 = HEAD + CAST_H + M, r3 = r2 + FH + CAP;
  await frame('village', X1, r2, 'AREA 1: SNOWFALL VILLAGE', ['SKID SLIDES ACROSS THE ICE: JUMP HIM. THE NEXT ONE WARNS: YELLOW EYES, A RED !', 'NESTY POPS OPEN: A SMALLER, FASTER DOLL HOPS OUT. THREE DOLLS IN ALL.']);
  await frame('playroom', X2, r2, 'AREA 3: THE SHRINKING ROOM', ['SIR SNAP SPITS A WALNUT: DUCK WITH DOWN, OR SHOOT IT OUT OF THE AIR.', 'TINKER WINDS A BEATEN ROBOT UP AGAIN. A POPPET RATTLES: ITS GLOVE IS COMING.']);
  await frame('sled', X1, r3, 'AREA 2: THE SLED RUN', ['TODAY NO ROBOT IS ON SCREEN FOR THREE QUARTERS OF THE RUN. NOW SKIDS RACE YOU.', 'A HONK AND A RED ! BEHIND YOU, THEN ONE SLIDES PAST: JUMP, THEN SHOOT HIM.']);
  const blk = blocks(X2, r3 + 4);
  blk('WHAT I MEASURED IN THE LIVE MISSION', YEL, ['THE TEST BOT MEETS ABOUT 20 ROBOTS A MINUTE: AS MANY AS IN MISSIONS 2, 7, 8, 9.', 'SO I READ MORE ENEMIES AS MORE KINDS, NOT MORE OF THE SAME. TODAY THERE ARE 7.', '10 OF THE 17 ROBOTS IN THE VILLAGE ARE TICK-TOCKS, 15 OF THE 22 IN THE PLAYROOM', 'ARE TIN DRUMMERS. NOTHING ON FOOT MAKES YOU DUCK. ALL FALL TO 1 OR 2 SHOTS.', 'THE FIVE NEW KINDS EACH ASK FOR A MOVE THE MISSION DOES NOT ASK FOR TODAY.']);
  blk('WHERE THEY LIVE', GRN, ['VILLAGE: SKID ON BOTH ICE PATCHES, A NESTY, A POPPET, TINKER IN THE BIG FIGHT.', 'SLED RUN: SKIDS FROM BEHIND.', 'PLAYROOM: SIR SNAP, NESTY, POPPET, AND TINKER WITH THE TIN DRUMMERS.', 'PLAN: ABOUT A DOZEN MORE ROBOTS, AND SOME TICK-TOCKS AND DRUMMERS MAKE WAY FOR', 'NEW KINDS. THE MISSION GROWS FROM ABOUT 140 TO ABOUT 155 SECONDS FOR THE BOT.']);
  blk('FAIR FOR 8-10 YEAR OLDS', PNK, ['EVERY NEW ROBOT WARNS WITH YELLOW EYES AND A RED ! BEFORE IT CAN HURT.', 'ON FOOT EVERY ATTACK HAS TWO WAYS OUT. A DUCKING HERO IS NEVER HIT BY A WALNUT.', 'TINKER WINDS UP TWO ROBOTS AT MOST. NOTHING NEW FLASHES.']);
  blk('YOUR PICKS (WITH THE KIDS)', '#86f3ff', ['1. WHICH ROBOTS: ALL FIVE, OR ONLY SOME.', '2. THEIR NAMES: SKID, NESTY, SIR SNAP, POPPET, TINKER, OR YOUR OWN.', '3. THE KING: THREE ACTS (SHEET 2), OR ONLY THE NEW ATTACKS IN HIS TWO PARTS.', '4. HOW MANY: A DOZEN MORE ROBOTS (A LITTLE LONGER), OR ONLY SWAP KINDS IN.']);
});

// --------------------------------------------------------------------------------------------------------- 2: the King
await sheet('proposal-sheet-2-king.png', 'MISSION 10: THE KING IN THREE ACTS', 'PROPOSAL, PART 2 OF 2' + SUB, HEAD + (FH + CAP) * 2 + M, async (g, frame, blocks) => {
  const r1 = HEAD, r2 = HEAD + FH + CAP;
  await frame('king1', X1, r1, 'ACT 1: IN HIS BOX', ['NEW: THE GLOVE PUNCHES ALONG THE FLOOR. JUMP IT, OR STAND OUT OF ITS REACH.', 'NEW: SHOOT A FLYING DRUMMER AND IT IS KNOCKED BACK AT HIM: BONK, +3 JAM.']);
  await frame('king2', X2, r1, 'ACT 2: ON HIS SPRING', ['NEW: BIG BOING. WHERE HE LANDS, THE FLOOR RIPPLES AWAY BOTH WAYS: JUMP IT.', 'THE HARD LANDING SHAKES A PRESENT OFF THE BELT. NOW AND THEN A HEART IS IN IT.']);
  await frame('king3', X1, r2, 'ACT 3: THE GRAND FINALE', ['NEW: SWING. HE LEANS OVER AND SWEEPS HIS MITT ACROSS AT HEAD HEIGHT: DUCK.', 'HIS LAST TOYS DROP IN BETWEEN THE SWINGS. THEN HE RUNS DOWN: SHOOT THE KEY.']);
  const blk = blocks(X2, r2 + 4);
  blk('THE FIGHT TODAY', BLU, ['TWO PARTS, FOUR ATTACKS, ALWAYS IN THE SAME ORDER:', 'TOY TOSS, TOY TOSS, POP!   THEN   BOING, BOING, WIND UP.', 'IT IS LONG ENOUGH: 45 SECONDS FOR THE TEST BOT, LIKE MEGA BEAR IN MISSION 2.', 'BUT EVERY ATTACK IS A RING ON THE FLOOR TO WALK OUT OF. THEN STAND AND SHOOT.']);
  blk('THE NEW SHOW', YEL, ['THREE ACTS, SEVEN ATTACKS. EACH NEW ONE ASKS FOR ANOTHER MOVE:', 'GLOVE: JUMP.   BIG BOING: JUMP THE RIPPLE.   SWING: DUCK.', 'THE NEW ROBOTS ON THE WAY TEACH THOSE MOVES: SKID (JUMP), SIR SNAP (DUCK),', 'POPPET (A BOX THAT PUNCHES). THE KING IS THE EXAM.', 'EACH ACT IS A LITTLE FASTER. THE WARNINGS KEEP THEIR FULL LENGTH.', 'THREE LAMPS UNDER HIS NAME SHOW THE ACT. THE FIGHT STAYS ABOUT AS LONG AS IT IS.']);
  blk('WHAT STAYS', GRN, ['THE CRANK AND THE JAM GAUGE, DIZZY, POP!, BOING, WIND UP, HIS VOICE.', 'A HEART WHEN YOU ARE ON YOUR LAST ONE. HE STAYS HURT AFTER A CONTINUE.']);
  blk('FAIR FOR 8-10 YEAR OLDS', PNK, ['A WARNING BEFORE EVERYTHING. JUMP! OR DUCK! OVER THE HERO, AS IN MISSION 2.', 'TWO WAYS OUT OF EVERY ATTACK. NO FLASHING.']);
});
