import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES } from '../src/campaign.js';
import { BOSS_TYPES, DEFAULT_BOSS, getBossName, getBossType, isBossImplemented } from '../src/bosses.js';

test('every chapter names a boss and chapter one fights the mother egg', () => {
  for (const stage of Object.values(STAGES)) assert.equal(typeof stage.boss, 'string', `chapter ${stage.chapter}`);
  assert.equal(STAGES[1].boss, 'motherEgg');
  assert.ok(isBossImplemented('motherEgg'));
});

test('bosses that are not built yet fall back to the mother egg', () => {
  assert.equal(getBossType('notBuiltYet'), BOSS_TYPES[DEFAULT_BOSS]);
  assert.equal(getBossType(undefined).id, 'motherEgg');
  assert.equal(isBossImplemented('notBuiltYet'), false);
  assert.equal(isBossImplemented('whiteLotusCore'), true);
  for (const type of Object.values(BOSS_TYPES)) assert.equal(typeof type.update, 'function');
});

test('the displayed boss name falls back to the chapter name until the boss has its own', () => {
  assert.equal(getBossName(STAGES[1]), '母卵');
  assert.equal(getBossName(STAGES[6]), '白蓮の核');
  assert.equal(getBossName({ boss: 'notBuiltYet', motherName: '母卵' }), '母卵');
  assert.equal(getBossName(STAGES[3]), '水門の母');
});

test('the thirst mother drains the nearest eggs and heals only by those left alive', async () => {
  const { pickDrainTargets, drainHealAmount, updateThirstDrain } = await import('../src/bosses.js');
  const { Config } = await import('../src/config.js');
  const at = (x, z, extra = {}) => ({ position: { x, z }, dead: false, isMother: false, aquatic: false, ...extra });
  const eggs = [at(30, 0), at(3, 0), at(5, 0, { aquatic: true }), at(8, 0), at(1, 1, { dead: true }), at(6, 0)];
  const targets = pickDrainTargets(eggs, { x: 0, z: 0 }, 22, 2);
  assert.deepEqual(targets, [eggs[1], eggs[2]]);
  assert.equal(drainHealAmount(400, 3, 0.05), 60);

  const cfg = Config.boss.thirstMother;
  const calls = [];
  const game = {
    state: 'playing',
    eggs,
    consumeEggForBoss(egg) { egg.dead = true; calls.push('consume'); },
    onThirstDrainStart(_m, list) { calls.push(`start:${list.length}`); },
    onThirstDrainEnd(_m, consumed, total) { calls.push(`end:${consumed}/${total}`); }
  };
  const mother = { game, position: { x: 0, z: 0 }, hp: 100, maxHp: 400 };
  updateThirstDrain(mother, cfg.firstDelay + 0.01);
  assert.equal(mother.thirst.state, 'draining');
  mother.thirst.targets[0].dead = true; // the player broke one egg in time
  updateThirstDrain(mother, cfg.drainSeconds + 0.01);
  const drained = Math.min(cfg.count, 4) - 1;
  assert.equal(mother.hp, 100 + drainHealAmount(400, drained, cfg.healRatioPerEgg));
  assert.equal(calls.at(-1), `end:${drained}/${Math.min(cfg.count, 4)}`);
  assert.equal(mother.thirst.state, 'idle');
});

test('chapter five fights the thirst mother under its own name', () => {
  assert.ok(isBossImplemented('thirstMother'));
  assert.equal(getBossName(STAGES[5]), '渇きの母');
});

test('chapter two fights the pursuer: it walks toward the player, slides along walls and opens only while laying', async () => {
  const { pursuerStep, pursuerDamageScale, updatePursuer } = await import('../src/bosses.js');
  const { Config } = await import('../src/config.js');
  assert.equal(getBossName(STAGES[2]), '追い手');
  const never = () => false;
  assert.deepEqual(pursuerStep({ x: 0, z: 0 }, { x: 10, z: 0 }, 2, 1.6, never), { x: 2, z: 0 });
  assert.equal(pursuerStep({ x: 0, z: 0 }, { x: 1, z: 0 }, 2, 1.6, never), null); // close enough: stays put
  const wallAhead = (p) => p.x > 0.5 && Math.abs(p.z) < 0.1;
  const slid = pursuerStep({ x: 0, z: 0 }, { x: 10, z: 10 }, 2, 1.6, (p) => p.x > 0.5);
  assert.equal(slid.x, 0);
  assert.ok(slid.z > 0);
  assert.ok(pursuerStep({ x: 0, z: 0 }, { x: 10, z: 0 }, 2, 1.6, wallAhead) === null);

  const cfg = Config.boss.pursuer;
  assert.equal(pursuerDamageScale('laying', cfg), cfg.openDamageScale);
  assert.equal(pursuerDamageScale('chasing', cfg), cfg.closedDamageScale);
  assert.ok(cfg.openDamageScale > 1 && cfg.closedDamageScale < 1);

  const calls = [];
  const player = { position: { x: 40, z: 0 }, dead: false, form: 'human', takeDamage(n) { calls.push(`hit:${n}`); } };
  const game = {
    state: 'playing', player,
    isBlockedByBuilding: () => false,
    onPursuerLayStart() { calls.push('lay'); },
    onPursuerLayEnd() { calls.push('close'); }
  };
  const mother = { game, position: { x: 0, z: 0 } };
  updatePursuer(mother, 1);
  assert.equal(mother.pursuit.state, 'chasing');
  assert.ok(Math.abs(mother.position.x - cfg.speed) < 1e-9);
  updatePursuer(mother, cfg.firstLayDelay);
  assert.equal(mother.pursuit.state, 'laying');
  const stoppedAt = mother.position.x;
  updatePursuer(mother, 0.5);
  assert.equal(mother.position.x, stoppedAt); // stands still while laying
  updatePursuer(mother, cfg.layDuration);
  assert.equal(mother.pursuit.state, 'chasing');
  assert.deepEqual(calls, ['lay', 'close']);

  player.position = { x: mother.position.x + 1, z: 0 };
  updatePursuer(mother, 0.01);
  assert.equal(calls.at(-1), `hit:${cfg.contactDamage}`);
  player.form = 'bird';
  mother.pursuit.contactTimer = 0;
  updatePursuer(mother, 0.01);
  assert.equal(calls.at(-1), `hit:${cfg.contactDamage}`);
  assert.equal(calls.filter(c => c.startsWith('hit')).length, 1); // bird form floats over it
});

test('the floodgate mother is immune while submerged and surfaces, stunned, after three fish bites', async () => {
  const { floodgateBite, floodgateDamageScale, updateFloodgate } = await import('../src/bosses.js');
  const { Config } = await import('../src/config.js');
  const cfg = Config.boss.floodgateMother;
  const calls = [];
  const game = {
    state: 'playing',
    onFloodgateBite: (m, bites, needed) => calls.push(['bite', bites, needed]),
    onFloodgateSurface: () => calls.push(['surface']),
    onFloodgateSubmerge: () => calls.push(['submerge']),
    onFloodgateStream: (m, count) => calls.push(['stream', count])
  };
  const mother = { game, position: { x: 0, z: 0 } };
  const type = BOSS_TYPES.floodgateMother;
  assert.equal(STAGES[3].boss, 'floodgateMother');
  updateFloodgate(mother, cfg.firstStreamDelay + 0.01);
  assert.deepEqual(calls.pop(), ['stream', cfg.streamCount]);
  assert.equal(type.damageScale(mother), cfg.submergedDamageScale);
  assert.equal(floodgateBite(mother), true);
  assert.equal(floodgateBite(mother), true);
  assert.deepEqual(calls.slice(-2), [['bite', 1, 3], ['bite', 2, 3]]);
  assert.equal(floodgateBite(mother), true);
  assert.deepEqual(calls.pop(), ['surface']);
  assert.equal(mother.floodgate.state, 'surfaced');
  assert.equal(type.damageScale(mother), cfg.surfacedDamageScale);
  assert.equal(floodgateBite(mother), false, 'bites do not count while it is up');
  updateFloodgate(mother, cfg.stunSeconds - 0.5);
  assert.equal(calls.filter(([name]) => name === 'stream').length, 0, 'no tadpole lines while stunned');
  updateFloodgate(mother, 0.6);
  assert.deepEqual(calls.pop(), ['submerge']);
  assert.equal(mother.floodgate.state, 'submerged');
  assert.equal(mother.floodgate.bites, 0);
  assert.equal(floodgateDamageScale('submerged', cfg), 0);
});

test('a tadpole line runs from the floodgate mother toward the player', async () => {
  const { floodgateStreamPoints } = await import('../src/bosses.js');
  const { direction, points } = floodgateStreamPoints({ x: 0, z: 0 }, { x: 10, z: 0 }, 3, 3, 1.5);
  assert.deepEqual(direction, { x: 1, z: 0 });
  assert.deepEqual(points, [{ x: 3, z: 0 }, { x: 4.5, z: 0 }, { x: 6, z: 0 }]);
  assert.deepEqual(floodgateStreamPoints({ x: 2, z: 2 }, { x: 2, z: 2 }, 1, 3, 1).points, [{ x: 2, z: 5 }]);
});

// A20（2026-11-19）: 渇きの母が吸っている間の鳥の急降下は、届く範囲で一番近い「吸われている卵」を狙う。
test('pickDrainedDiveTarget picks the nearest drained egg in reach, only while draining', async () => {
  const { pickDrainedDiveTarget } = await import('../src/bosses.js');
  const egg = (x, z, extra = {}) => ({ position: { x, z }, dead: false, claimed: false, ...extra });
  const near = egg(2, 0);
  const far = egg(4, 0);
  const outOfReach = egg(9, 0);
  const claimed = egg(1, 0, { claimed: true });
  const draining = { dead: false, thirst: { state: 'draining', targets: [far, near, outOfReach, claimed] } };
  assert.equal(pickDrainedDiveTarget([draining], { x: 0, z: 0 }, 4.5), near);
  near.dead = true;
  assert.equal(pickDrainedDiveTarget([draining], { x: 0, z: 0 }, 4.5), far);
  const idle = { dead: false, thirst: { state: 'idle', targets: [far] } };
  assert.equal(pickDrainedDiveTarget([idle], { x: 0, z: 0 }, 4.5), null);
  assert.equal(pickDrainedDiveTarget([{ dead: false }], { x: 0, z: 0 }, 4.5), null);
});

test('on water stages the boss floods the whole map after a warning, and only fish form is safe', async () => {
  const { createTideState, updateTide, tideHitsPlayer } = await import('../src/bosses.js');
  const cfg = { firstDelay: 2, interval: 10, warning: 3, retryDelay: 1, shockwaveGap: 1 };
  const tide = createTideState(cfg);
  const open = { canStart: true, stunned: false };
  assert.equal(updateTide(tide, 1.5, cfg, open), null);
  assert.equal(updateTide(tide, 0.6, cfg, { canStart: false, stunned: false }), null, 'waits while blocked');
  assert.equal(tide.timer, cfg.retryDelay);
  assert.equal(updateTide(tide, 1, cfg, open), 'warn');
  assert.equal(tide.state, 'warning');
  assert.equal(updateTide(tide, 2.9, cfg, open), null);
  assert.equal(updateTide(tide, 0.2, cfg, open), 'strike');
  assert.deepEqual([tide.state, tide.timer, tide.strikes], ['idle', cfg.interval, 1]);

  assert.equal(updateTide(tide, 10, cfg, open), 'warn');
  assert.equal(updateTide(tide, 0.1, cfg, { canStart: true, stunned: true }), 'cancel', 'a surfaced floodgate mother calls it off');
  assert.equal(tide.state, 'idle');
  assert.equal(tide.strikes, 1);

  assert.equal(tideHitsPlayer({ dead: false, form: 'fish' }), false);
  assert.equal(tideHitsPlayer({ dead: false, form: 'human' }), true);
  assert.equal(tideHitsPlayer({ dead: false, form: 'bird' }), true);
});

test('the great wave never builds while the mother egg is charging or just released its shockwave', async () => {
  const { tideClearOfShockwave, BOSS_TYPES } = await import('../src/bosses.js');
  const cfg = { warning: 3, shockwaveGap: 1 };
  const mother = (shockwaveState, shockwaveTimer, type = BOSS_TYPES.thirstMother) => ({ bossType: type, shockwaveState, shockwaveTimer });
  assert.equal(tideClearOfShockwave(mother('warning', 5), cfg, 10), false);
  assert.equal(tideClearOfShockwave(mother('idle', 3.5), cfg, 10), false, 'shockwave would start during the warning');
  assert.equal(tideClearOfShockwave(mother('idle', 9.5), cfg, 10), false, 'shockwave just went off');
  assert.equal(tideClearOfShockwave(mother('idle', 6), cfg, 10), true);
  assert.equal(tideClearOfShockwave(mother('idle', 0.5, BOSS_TYPES.floodgateMother), cfg, 10), true, 'no shockwave to avoid');
});

test('a tadpole line route is drawn only as far as the water goes', async () => {
  const { floodgateStreamPathLength } = await import('../src/bosses.js');
  const allWater = () => true;
  assert.equal(floodgateStreamPathLength({ x: 0, z: 0 }, { x: 1, z: 0 }, 6, allWater), 6);
  // Land from x = 4 on: the strip stops at the last water step before it.
  const shore = (p) => p.x < 4;
  assert.equal(floodgateStreamPathLength({ x: 0, z: 0 }, { x: 1, z: 0 }, 10, shore), 3.5);
  assert.equal(floodgateStreamPathLength({ x: 0, z: 0 }, { x: 0, z: 1 }, 10, () => false), 0);
});
