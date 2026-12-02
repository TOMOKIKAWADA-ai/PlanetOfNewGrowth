import test from 'node:test';
import assert from 'node:assert/strict';
import { focusOffset } from '../src/camera-rig.js';

const cfg = { enabled: true, range: 18, ratio: 0.5, maxOffset: 6, rate: 3 };

test('no lean without a point, when switched off, or out of range', () => {
  assert.deepEqual(focusOffset({ x: 0, z: 0 }, null, cfg), { x: 0, z: 0 });
  assert.deepEqual(focusOffset({ x: 0, z: 0 }, { x: 8, z: 0 }, { ...cfg, enabled: false }), { x: 0, z: 0 });
  assert.deepEqual(focusOffset({ x: 0, z: 0 }, { x: 19, z: 0 }, cfg), { x: 0, z: 0 });
});

test('leans half way toward a near point', () => {
  const o = focusOffset({ x: 1, z: 1 }, { x: 1, z: 9 }, cfg);
  assert.ok(Math.abs(o.x) < 1e-9);
  assert.ok(Math.abs(o.z - 4) < 1e-9);
});

test('the lean is capped at maxOffset', () => {
  const o = focusOffset({ x: 0, z: 0 }, { x: 12, z: 9 }, cfg);
  assert.ok(Math.abs(Math.hypot(o.x, o.z) - 6) < 1e-9);
  assert.ok(o.x > 0 && o.z > 0);
});
