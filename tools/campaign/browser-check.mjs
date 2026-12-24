// Campaign in a real browser (Chromium, the built index.html): node tools/campaign/browser-check.mjs [outdir]
// Real key presses: NEW GAME, the prologue, the briefing, play to the first checkpoint; then the page is opened again
// (the save must outlive it) and CONTINUE must put the hero back at that checkpoint. About one minute.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('needs Playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
const GAME = process.env.RR_GAME || process.cwd(), HTML = path.join(GAME, 'index.html');
const OUT = process.argv[2] || path.join(GAME, 'tools/campaign/shots/browser'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });   // one context: localStorage is kept
const errors = [];
async function open() {
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + HTML);
  await page.waitForFunction("typeof devStart === 'function' && window.bootInfo", null, { timeout: 60000 });
  await page.waitForTimeout(800);
  return page;
}
const tapKey = async (page, k, ms = 350) => { await page.keyboard.down(k); await page.waitForTimeout(60); await page.keyboard.up(k); await page.waitForTimeout(ms); };
const waitFor = async (page, test, ms) => { for (let t = 0; t < ms; t += 50) { if (await page.evaluate(test)) return true; await page.waitForTimeout(50); } return false; };

let page = await open();
ok(await page.evaluate(() => G.state === 'title' && CAMPAIGN.menu().pick === 0 && !CAMPAIGN.save()), 'a fresh page: the title menu on NEW GAME, no save');
await page.screenshot({ path: path.join(OUT, '1-title.png') });
await tapKey(page, 'Enter'); ok(await waitFor(page, () => G.state === 'difficulty', 2000), 'Enter: the level screen');
await tapKey(page, 'Enter'); ok(await waitFor(page, () => G.state === 'select', 2000), 'Enter: hero select');
await tapKey(page, 'Enter'); ok(await waitFor(page, () => G.state === 'play' && CAMPAIGN.tale()?.i === 0, 2000), 'Enter: the prologue');
await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '2-prologue.png') });
for (let k = 0; k < 6 && await page.evaluate(() => !!CAMPAIGN.tale()); k++) await tapKey(page, 'Enter', 500);
ok(await page.evaluate(() => !CAMPAIGN.tale() && STORY.briefing()?.i === 0), 'Enter through the prologue: the Mission 1 briefing');
for (let k = 0; k < 6 && await page.evaluate(() => !!STORY.briefing()); k++) await tapKey(page, 'Enter', 500);
for (let k = 0; k < 30 && await page.evaluate(() => G.intro); k++) await tapKey(page, 'Enter', 300);
ok(await page.evaluate(() => G.state === 'play' && !STORY.briefing()), 'Mission 1 plays');
// walk on shooting (invincible, so the walk is about the save, not the fight) until the first checkpoint is saved
await page.evaluate(() => { dbg.god = true; });
await page.keyboard.down('ArrowRight'); await page.keyboard.down('KeyX');
await page.waitForTimeout(8000);
// the first fight holds the hero short of the checkpoint: put them past its line (the engine itself then moves the
// checkpoint, and the campaign saves it)
await page.evaluate(() => { const cp = LV.sections[1].x; G.enemies.length = 0; for (const l of G.locks) if (l.at <= cp) { l.done = true; l.active = false; } G.p.x = cp + 40; G.p.y = groundAt(G.p.x); });
const reached = await waitFor(page, () => CAMPAIGN.save()?.cp > 0 || G.state !== 'play', 5000);
await page.keyboard.up('ArrowRight'); await page.keyboard.up('KeyX');
console.log('info walked to x ' + await page.evaluate(() => Math.round(G.p.x) + ' ' + G.state + ' section ' + G.section));
const s1 = await page.evaluate(() => ({ ...CAMPAIGN.save(), stored: localStorage.getItem(CAMPAIGN.KEY) }));
ok(reached && s1.level === 0 && s1.cp > 0 && JSON.parse(s1.stored).cp === s1.cp, 'walking on saves the first checkpoint (' + s1.cp + ') in localStorage');
await page.close();
page = await open();
ok(await page.evaluate(() => G.state === 'title' && CAMPAIGN.menu().pick === 1), 'the page opened again: CONTINUE is highlighted');
await page.screenshot({ path: path.join(OUT, '3-title-continue.png') });
await tapKey(page, 'Enter'); await tapKey(page, 'Enter'); await tapKey(page, 'Enter');
ok(await waitFor(page, () => G.state === 'play' && G.level === 0 && G.cam.x === CAMPAIGN.save().cp, 3000), 'CONTINUE: Mission 1 at checkpoint ' + s1.cp);
await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '4-continued.png') });
ok(!errors.length, 'no error from the page' + (errors.length ? ': ' + errors[0] : ''));
await browser.close();
console.log(fails ? fails + ' of ' + checks + ' checks FAILED' : 'ALL OK (' + checks + ' checks)');
process.exit(fails ? 1 : 0);
