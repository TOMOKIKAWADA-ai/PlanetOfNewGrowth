import test from 'node:test';
import assert from 'node:assert/strict';
import { createLilyPadGeometry, createPebbleGeometry, layoutLilyCluster, waterShoreDecorEnabled } from '../src/waterShoreDecor.js';

function seeded(seed = 7) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

test('lily pad is a flat notched disc that stays near the water surface', () => {
  const geometry = createLilyPadGeometry({ radius: 0.5, segments: 16 });
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  assert.ok(box.max.y - box.min.y < 0.05, 'pad should be nearly flat');
  assert.ok(box.max.x <= 0.5 + 1e-6 && box.min.x >= -0.5 - 1e-6);
  assert.equal(geometry.getAttribute('color').count, geometry.getAttribute('position').count);
});

test('pebbles are squashed and sit above their origin', () => {
  const geometry = createPebbleGeometry(seeded());
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new (geometry.boundingBox.min.constructor)());
  assert.ok(size.y < size.x * 0.6, 'pebble should be flat');
  assert.ok(Math.abs(geometry.boundingBox.min.y) < 1e-6);
});

test('lily cluster keeps pads around its center without stacking them', () => {
  const pads = layoutLilyCluster({ x: 10, z: -4 }, 5, seeded(3));
  assert.equal(pads.length, 5);
  for (const pad of pads) assert.ok(Math.hypot(pad.x - 10, pad.z + 4) <= 2.3);
  const stacked = pads.some((a, i) => pads.some((b, j) => i < j && Math.hypot(a.x - b.x, a.z - b.z) < 0.05));
  assert.equal(stacked, false);
});

test('lily pads follow the config switch and the URL override', () => {
  assert.equal(waterShoreDecorEnabled({ visuals: { waterLilyPads: true } }, ''), true);
  assert.equal(waterShoreDecorEnabled({ visuals: { waterLilyPads: true } }, '?lilyPads=0'), false);
  assert.equal(waterShoreDecorEnabled({ visuals: { waterLilyPads: false } }, '?lilyPads=1'), true);
  assert.equal(waterShoreDecorEnabled({ visuals: { waterLilyPads: false } }, ''), false);
});
