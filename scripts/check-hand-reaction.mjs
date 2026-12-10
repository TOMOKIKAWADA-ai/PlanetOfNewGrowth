// A53 probe: how often does a hand (E11) grab a player who reacts like a person (with a delay) to its tell?
// Chapter 4, Tsukimi. Each trial clears the field, puts one hand next to the player and drives the stick
// from an in-page per-frame hook. Scenarios: stand still, walk past without reacting, walk past and turn away
// r seconds after the tell starts, walk straight at it and turn away after r seconds.
// Usage: PLAYWRIGHT_MODULE=... node scripts/check-hand-reaction.mjs  (env N = trials per scenario, Q = URL query)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const N = Number(process.env.N ?? 6);
const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route('**/src/main.js*', async route => {
  const response = await route.fetch();
  await route.fulfill({ response, body: await response.text() + '\nwindow.__botTest = { get game() { return activeGame; }, input: appInput, Config };' });
});
await page.goto('http://127.0.0.1:5183/' + (process.env.Q ?? ''), { timeout: 120000 });
await page.locator('#titleStartButton').click();
await page.locator('[data-action="skip"]').click();
await page.keyboard.press('F2');
await page.locator('[data-stage-id="4"]').click();
await page.locator('[data-character="tsukimi"]').click();
await page.locator('#characterConfirm').click();
await page.locator('[data-action="skip"]').click();
await page.waitForFunction(() => window.__botTest.game?.state === 'playing', null, { timeout: 60000 });
await page.evaluate(() => {
  const { game, input } = window.__botTest;
  game.player.maxHp = game.player.hp = 99999;
  // Keep eggs from hatching and the mother from arriving during the probe.
  game.elapsed = 20;
  window.__probe = { scenario: null };
  const tick = () => {
    const p = window.__probe;
    const g = window.__botTest.game;
    if (g && p.scenario && p.hand && g.state === 'playing') {
      const pl = g.player.position;
      const h = p.hand.position;
      const state = p.hand.hand.state;
      if (state === 'windup' && p.windupAt == null) { p.windupAt = performance.now(); p.windupDist = Math.hypot(h.x - pl.x, h.z - pl.z); }
      if (state === 'hold' && !p.result) p.result = 'grab';
      if (state === 'approach' && p.windupAt != null && !p.result) p.result = 'miss';
      const reacting = p.react != null && p.windupAt != null && performance.now() - p.windupAt >= p.react * 1000;
      let mx = 0; let mz = 0;
      if (p.scenario === 'still') { mx = 0; mz = 0; }
      else if (reacting || (p.result === 'grab' && p.scenario !== 'pass')) {
        const dx = pl.x - h.x; const dz = pl.z - h.z; const d = Math.hypot(dx, dz) || 1;
        mx = dx / d; mz = dz / d;
      } else if (p.scenario === 'pass') { mx = 1; mz = 0; }
      else if (p.scenario === 'toward') {
        const dx = h.x - pl.x; const dz = h.z - pl.z; const d = Math.hypot(dx, dz) || 1;
        if (d > 1.5) { mx = dx / d; mz = dz / d; }
      }
      input.setTouchMovement(mx, mz);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

async function trial(scenario, react) {
  await page.evaluate(({ scenario, react }) => {
    const { game } = window.__botTest;
    const pl = game.player;
    if (pl.grabbedBy) pl.releaseGrab('freed');
    pl.hp = pl.maxHp;
    game.elapsed = 20;
    for (const e of game.enemies ?? []) e.dead = true;
    for (const egg of game.eggs ?? []) { egg.position.x += 300; egg.object?.position.copy?.(egg.position); }
    // Start near the middle of the map, walking +x has room.
    pl.position.set(-6, pl.position.y, 0);
    const offset = scenario === 'still' ? { x: 4.4, z: 0.6 } : scenario === 'pass' ? { x: 11, z: 2.5 } : { x: 9, z: 0.5 };
    const hand = game.spawnEnemy('hand', { x: pl.position.x + offset.x, y: 0, z: pl.position.z + offset.z }, null, { ignoreCap: true });
    hand.hp = hand.maxHp = 99999;
    hand.hand.cooldown = scenario === 'still' ? 1.5 : 0;
    Object.assign(window.__probe, { scenario, react, hand, windupAt: null, windupDist: null, result: null });
  }, { scenario, react });
  await page.waitForFunction(() => window.__probe.result, null, { timeout: 8000 }).catch(() => {});
  const r = await page.evaluate(() => {
    const p = window.__probe;
    const out = { result: p.result ?? 'none', windupDist: p.windupDist == null ? null : Math.round(p.windupDist * 100) / 100 };
    p.scenario = null;
    window.__botTest.input.setTouchMovement(0, 0);
    return out;
  });
  await page.waitForTimeout(400);
  return r;
}

const scenarios = [
  ...(process.env.ONLY_SLOW ? [] : [['still', null], ['pass', null], ['pass', 0.2], ['pass', 0.35]]), ['pass', 0.5], ['pass', 0.65], ['pass', 0.8],
  ['toward', 0.35], ['toward', 0.5], ['toward', 0.65], ['toward', 0.8],
];
const summary = [];
for (const [scenario, react] of scenarios) {
  const results = [];
  for (let i = 0; i < N; i++) results.push(await trial(scenario, react));
  const grabs = results.filter(r => r.result === 'grab').length;
  const none = results.filter(r => r.result === 'none').length;
  const dists = results.map(r => r.windupDist).filter(d => d != null);
  const row = { scenario, react, grabs, trials: N, noTell: none, tellDist: dists.length ? Math.round(dists.reduce((a, b) => a + b, 0) / dists.length * 100) / 100 : null };
  summary.push(row);
  console.log(JSON.stringify(row));
}
if (process.env.SHOT) {
  await page.evaluate(() => {
    const { game } = window.__botTest;
    const pl = game.player;
    if (pl.grabbedBy) pl.releaseGrab('freed');
    for (const e of game.enemies ?? []) e.dead = true;
    const hand = game.spawnEnemy('hand', { x: pl.position.x + 4.2, y: 0, z: pl.position.z + 1 }, null, { ignoreCap: true });
    hand.hp = hand.maxHp = 99999; hand.hand.cooldown = 0.2;
  });
  await page.waitForTimeout(650);
  await page.screenshot({ path: process.env.SHOT + '-windup.png' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: process.env.SHOT + '-grab.png' });
}
console.log(JSON.stringify({ errors }));
await browser.close();
