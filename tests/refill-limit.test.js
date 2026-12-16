import test from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/config.js';
import { createRefillLimiter, takeRefillToken, tickRefillLimiter } from '../src/refillLimit.js';

const cfg = { enabled: true, perSecond: 1.5, burst: 6, surgeScale: 1.5 };

// A61: 一度に大勢倒しても、溜めておいた burst 体分のあとは 1 秒に perSecond 体ずつしか戻らない
test('after the stored burst is used, the field refills at perSecond', () => {
  const limiter = createRefillLimiter(cfg);
  let hatched = 0;
  for (let i = 0; i < 20; i++) if (takeRefillToken(limiter, cfg)) hatched++;
  assert.equal(hatched, 6);
  // 10 秒、毎フレーム孵ろうとする
  for (let frame = 0; frame < 600; frame++) {
    tickRefillLimiter(limiter, cfg, 1 / 60, 'calm');
    if (takeRefillToken(limiter, cfg)) hatched++;
  }
  assert.ok(hatched >= 6 + 14 && hatched <= 6 + 15, `hatched ${hatched}`);
});

test('the surge fills faster, and stored tokens never pass burst', () => {
  const calm = createRefillLimiter(cfg);
  const surge = createRefillLimiter(cfg);
  calm.tokens = 0;
  surge.tokens = 0;
  tickRefillLimiter(calm, cfg, 2, 'calm');
  tickRefillLimiter(surge, cfg, 2, 'surge');
  assert.equal(calm.tokens, 3);
  assert.equal(surge.tokens, 4.5);
  tickRefillLimiter(calm, cfg, 100, 'calm');
  assert.equal(calm.tokens, 6);
});

test('disabled means no limit, and the shipped config can be turned off', () => {
  const off = { ...cfg, enabled: false };
  const limiter = createRefillLimiter(off);
  limiter.tokens = 0;
  for (let i = 0; i < 50; i++) assert.equal(takeRefillToken(limiter, off), true);
  const shipped = Config.map.refillLimit;
  assert.equal(typeof shipped.enabled, 'boolean');
  assert.ok(shipped.perSecond > 0 && shipped.burst >= 1);
});
