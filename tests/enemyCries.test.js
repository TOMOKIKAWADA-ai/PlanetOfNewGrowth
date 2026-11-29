import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Config } from '../src/config.js';
import { ENEMY_CRY_FAMILIES, enemyCryKey } from '../src/enemyCries.js';

test('every enemy type in Config has a cry family', () => {
  const types = Object.keys(Config.enemy).filter((key) => typeof Config.enemy[key]?.hp === 'number');
  for (const type of types) assert.match(enemyCryKey(type) ?? '', /^cry[A-Z]/, type);
});

test('every cry family has a sound file, original and normalized', () => {
  for (const key of new Set(Object.values(ENEMY_CRY_FAMILIES))) {
    const file = `enemy_cry_${key.slice(3).toLowerCase()}`;
    assert.ok(existsSync(`assets/audio/sfx/${file}.wav`), file);
    assert.ok(existsSync(`assets/audio/sfx-normalized/${file}.wav`), file);
  }
});

test('things that are not enemies have no cry', () => {
  assert.equal(enemyCryKey('xp'), null);
  assert.equal(enemyCryKey(undefined), null);
});

test('cries are on by default with a cooldown', () => {
  assert.equal(Config.audio.enemyCries, true);
  assert.ok(Config.audio.enemyCryCooldown > 0);
});
