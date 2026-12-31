import test from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/config.js';
import { createPetalWatch, pickBossBody } from '../scripts/bot-petals.mjs';
import { botSource } from '../scripts/bot-seed.mjs';

const at = (x, z = 0) => ({ x, y: 0, z });

// A lotus of six petals in a ring of 8 around the core at the origin, as in the game. Petal 0 is at +x.
function lotusGame({ player: start = at(8 + 3), eggs = [], enemies = [], water = false } = {}) {
  const lotus = { state: 'closed', petals: [] };
  const core = { position: at(0), dead: false, lotusRole: 'core', lotus };
  lotus.core = core;
  lotus.petals = Array.from({ length: 6 }, (_, i) => ({
    position: at(Math.cos(i / 6 * Math.PI * 2) * 8, Math.sin(i / 6 * Math.PI * 2) * 8),
    dead: false, lotusRole: 'petal', lotus, isMother: true, hp: 19.2, maxHp: 19.2,
    takeDamage(amount) { this.hp -= amount; if (this.hp <= 0) this.dead = true; }
  }));
  const player = {
    position: start, form: 'human', mp: 100, maxMp: 100, hp: 100, maxHp: 100, specialTimer: 0, diveTarget: null, diveState: 'ready',
    seeds: [{}, {}], burst: 0, burstCooldownTimer: 0, level: 1,
    findNearestEgg(radius) {
      let best = null;
      for (const egg of [...eggs, ...lotus.petals]) {
        const d = Math.hypot(egg.position.x - this.position.x, egg.position.z - this.position.z);
        if (!egg.dead && d <= radius && (!best || d < best.d)) best = { egg, d };
      }
      return best?.egg ?? null;
    },
    trySpecialEggShot() {
      if (this.specialTimer > 0) return;
      const target = this.findNearestEgg(Config.player.specialEggRange, true);
      if (target) this.specialTimer = Config.player.specialInterval;
    },
    startDive(target) { this.diveTarget = target; },
    takeDamage() {}, addXp() {}
  };
  const game = {
    player, bossEggs: [core, ...lotus.petals], motherEgg: core, eggs, enemies, elapsed: 185, state: 'playing', isWaterStage: true, isWaterPosition: () => water,
    getBossTargets() { return this.bossEggs.filter(body => !body.dead && (body !== core || lotus.state === 'open')); }
  };
  return { game, player, lotus, core, watch: createPetalWatch({ game, player, Config }) };
}

test('egg shots beside a petal are split by what they aimed at', () => {
  const stray = { position: at(11), dead: false };
  const { player, watch } = lotusGame({ player: at(11), eggs: [stray] });
  player.trySpecialEggShot(); // the ordinary egg underfoot is closer than the petal 3 away
  player.trySpecialEggShot(); // still cooling down: not a shot
  stray.dead = true;
  player.specialTimer = 0;
  player.trySpecialEggShot();
  assert.deepEqual(watch.data.shots, { petal: 1, egg: 1 });
  assert.equal(watch.data.bulletsAtPetal, 2);
});

test('shots out of reach of every petal, or once the core is open, are not counted', () => {
  const stray = { position: at(40), dead: false };
  const { player, lotus, watch } = lotusGame({ player: at(40), eggs: [stray] });
  player.trySpecialEggShot();
  lotus.state = 'open';
  player.position = at(9);
  player.specialTimer = 0;
  player.trySpecialEggShot();
  assert.deepEqual(watch.data.shots, { petal: 0, egg: 0 });
});

test('damage to a petal is added up by source, never past its last HP', () => {
  const { lotus, watch } = lotusGame();
  watch.tick(0.1, 3);
  watch.tick(0.1, 3); // wrapping twice would count twice
  lotus.petals[0].takeDamage(2.2, 'special');
  lotus.petals[0].takeDamage(34, 'birdDive');
  assert.equal(watch.data.bulletsHitPetal, 1);
  assert.deepEqual(watch.summary().petalHpLost, { special: 2.2, birdDive: 17 });
});

test('dives near the petals are split into petals and the rest', () => {
  const { player, lotus, watch } = lotusGame();
  player.startDive(lotus.petals[0]);
  player.startDive({ position: at(12) });
  assert.deepEqual(watch.data.dives, { petal: 1, other: 1 });
});

test('being pushed needs the crowd to turn the stick away, and leaving the reach is counted once', () => {
  const enemies = [{ position: at(9), dead: false }, { position: at(9, 1), dead: false }, { position: at(9), dead: true }];
  const { player, watch } = lotusGame({ player: at(13), enemies });
  watch.steered({ x: 2, z: 0 }, { x: 1, z: 0 }, 2.5);
  watch.tick(0.5, 5);
  player.position = at(14.5); // 6.5 from the petal: out of the egg shot's reach
  watch.steered({ x: 0.5, z: 0 }, { x: -0.5, z: 0 }, 2.5); // the pull wins again
  watch.tick(0.5, 6.5);
  watch.tick(0.5, 6.5); // no steering this step (bound by a vine, a great wave)
  const summary = watch.summary();
  assert.equal(summary.pushedSeconds, 0.5);
  assert.equal(summary.pushedOut, 1);
  assert.equal(summary.crowd, 2);
  assert.deepEqual(summary.reachSeconds, { human: 0.5, bird: 0, fish: 0 });
});

test('what keeps the bot on the ground is counted separately and may overlap', () => {
  const { player, watch } = lotusGame({ water: false });
  watch.tick(1, 3);
  player.mp = 30;
  watch.tick(1, 16);
  player.form = 'bird';
  watch.tick(1, 3);
  assert.deepEqual(watch.summary().grounded, { seconds: 2, water: 0, lowMp: 1, bossFar: 1, free: 1 });
  const wet = lotusGame({ water: true });
  wet.watch.tick(1, 3);
  assert.equal(wet.watch.summary().grounded.water, 1);
});

test('the nearest rule finds the petal beside the bot, the first rule the far side of the ring', () => {
  const { game, lotus, core } = lotusGame();
  const beside = at(-10); // 2 from petal 3, 18 from petal 0
  assert.equal(pickBossBody(game.getBossTargets(), beside, 'first'), lotus.petals[0]);
  assert.equal(pickBossBody(game.getBossTargets(), beside, 'nearest'), lotus.petals[3]);
  lotus.state = 'open';
  assert.equal(pickBossBody(game.getBossTargets(), beside, 'nearest'), core);
  assert.equal(pickBossBody([], beside, 'nearest'), null);
  assert.equal(pickBossBody([], beside, 'first'), null);
});

test('the counter works from the text the test page gets, and the bot takes off by the chosen rule', async () => {
  const hooks = 'this.loadWaterStageProps(); this.loadBackgroundObjects(); this.spawnInitialEggs(); const placementIndex = this.backgroundObjects.length;';
  const injected = botSource(hooks, 1).match(/window\.__botTools = [\s\S]*?\n(?=\s*window\.__botTest)/)?.[0];
  assert.ok(injected, 'bot-seed.mjs must put the tools into the page');
  process.env.PLAYWRIGHT_MODULE ??= 'node:fs'; // the import only needs something to require; no browser is started
  const { installBot, botOptions } = await import('../scripts/bot-play.mjs');
  const saved = { window: globalThis.window, raf: globalThis.requestAnimationFrame };
  try {
    const run = (bossPick) => {
      const { game, player } = lotusGame({ player: at(-10) });
      const pressed = [];
      const noop = () => {};
      Object.assign(game, {
        spawnEnemyFromEgg: noop, onEggDestroyed: noop, playSfx: noop, playVoice: noop, showMessage: noop, spawnMotherShockwave: noop,
        onLotusPetalBroken: noop, clearSwarmbirdsByBurst: noop, onCrierCry: noop, onPlayerGrabbed: noop, onTideStrike: noop, onPlayerStunned: noop,
        nextStageBeat: 0, render: noop, update() { this.outcome = { victory: false }; }
      });
      const input = { setTouchMovement: noop, pressTouchAction: (action) => pressed.push(action), releaseTouchAction: noop };
      globalThis.window = { __botTest: { game, input, Config } };
      new Function(injected)();
      globalThis.requestAnimationFrame = noop;
      installBot({ ...botOptions, seed: 1, speed: 1, bossPick });
      game.frame();
      return { pressed, watch: globalThis.window.__botStats.petalWatch.data, player };
    };
    const first = run('first');
    assert.deepEqual(first.pressed, []);
    assert.ok(first.watch.nearSeconds > 0 && first.watch.grounded.bossFar > 0);
    const nearest = run('nearest');
    assert.deepEqual(nearest.pressed, ['transform']);
    assert.equal(nearest.watch.grounded.bossFar, 0);
  } finally {
    globalThis.window = saved.window;
    globalThis.requestAnimationFrame = saved.raf;
  }
});
