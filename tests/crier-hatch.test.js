import test from 'node:test';
import assert from 'node:assert/strict';
import { pickCryHatchEggs } from '../src/crier.js';
import { Config } from '../src/config.js';

const at = (x, extra = {}) => ({ position: { x, y: 0, z: 0 }, mature: true, dead: false, ...extra });
const cfg = { ...Config.enemy.crier, hatchCount: 1, hatchPlayerRange: 24, hatchMaxAlive: 6, cryRadius: 9 };
const pick = (extra = {}) => pickCryHatchEggs({
  eggs: [at(5), at(2), at(1, { mature: false }), at(1, { isMother: true }), at(1, { dead: true }), at(12)],
  enemies: [], crierPosition: { x: 0, y: 0, z: 0 }, playerPosition: { x: 10, y: 0, z: 0 }, cfg, enemyMax: 120, ...extra
}).map((egg) => egg.position.x);

test('a cry hatches the nearest mature egg inside its ring', () => {
  assert.deepEqual(pick(), [2]);
  assert.deepEqual(pick({ cfg: { ...cfg, hatchCount: 5 } }), [2, 5]);
});

test('no extra hatch when switched off, far from the player, or at a limit', () => {
  assert.deepEqual(pick({ cfg: { ...cfg, hatchCount: 0 } }), []);
  assert.deepEqual(pick({ playerPosition: { x: 25, y: 0, z: 0 } }), []);
  const called = Array.from({ length: 6 }, () => ({ calledByCrier: true, dead: false }));
  assert.deepEqual(pick({ enemies: called }), []);
  assert.deepEqual(pick({ enemies: [{ calledByCrier: true, dead: true }, ...called.slice(1)] }), [2]);
  assert.deepEqual(pick({ enemies: Array.from({ length: 120 }, () => ({ dead: false })) }), []);
});
