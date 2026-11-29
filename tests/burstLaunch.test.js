import test from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/config.js';
import { launchVelocity, stepLaunch } from '../src/burstLaunch.js';

const cfg = Config.enemy.burstLaunch;

test('a burst-killed enemy flies away from the burst, upward', () => {
  const v = launchVelocity({ from: { x: 0, z: 0 }, to: { x: 3, z: 0 }, cfg, rand: () => 0.5 });
  assert.ok(v.x > 0);
  assert.ok(Math.abs(v.z) < 1e-9);
  assert.ok(v.y >= cfg.upMin && v.y <= cfg.upMax);
  assert.ok(Math.abs(Math.hypot(v.x, v.z) - (cfg.speedMin + cfg.speedMax) / 2) < 1e-9);
});

test('heavy enemies fly lower and slower', () => {
  const light = launchVelocity({ from: { x: 0, z: 0 }, to: { x: 0, z: 2 }, cfg, rand: () => 0.5 });
  const heavy = launchVelocity({ from: { x: 0, z: 0 }, to: { x: 0, z: 2 }, cfg, heavy: true, rand: () => 0.5 });
  assert.ok(heavy.y < light.y);
  assert.ok(heavy.z < light.z);
});

test('with no direction (hit at its own spot) it still flies somewhere', () => {
  const v = launchVelocity({ from: { x: 1, z: 1 }, to: { x: 1, z: 1 }, cfg, rand: () => 0.25 });
  assert.ok(Math.hypot(v.x, v.z) >= cfg.speedMin);
  const none = launchVelocity({ from: null, to: { x: 1, z: 1 }, cfg, rand: () => 0.25 });
  assert.ok(Math.hypot(none.x, none.z) >= cfg.speedMin);
});

test('the flight bounces once, then lands and stops within a couple of seconds', () => {
  const v = launchVelocity({ from: { x: 0, z: 0 }, to: { x: 1, z: 0 }, cfg, rand: () => 1 });
  const state = { x: 0, y: 0, z: 0, vx: v.x, vy: v.y, vz: v.z, bounces: 0, landed: false };
  let time = 0;
  let maxY = 0;
  while (!state.landed && time < 5) {
    stepLaunch(state, 1 / 60, cfg);
    maxY = Math.max(maxY, state.y);
    time += 1 / 60;
  }
  assert.equal(state.landed, true);
  assert.equal(state.bounces, 1);
  assert.equal(state.y, 0);
  assert.ok(time < cfg.maxSeconds - cfg.lingerSeconds - cfg.sinkSeconds, `flight took ${time}`);
  assert.ok(maxY > 1, 'it goes up');
  assert.ok(state.x > 5 && state.x < 20, `distance ${state.x}`);
});
