import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Config } from '../src/config.js';
import { Player } from '../src/entities.js';

// B2-3: 鳥の急降下の音。本物の Player の急降下を、作り物のゲームで 1 回ぶん動かす。
function dive(target, { diveSfx = true, newSfx = true } = {}) {
  const saved = { diveSfx: Config.audio.diveSfx, newSfx: Config.audio.newSfx };
  Object.assign(Config.audio, { diveSfx, newSfx });
  const sounds = [];
  let time = 0;
  const player = Object.create(Player.prototype);
  Object.defineProperties(player, {
    birdMotherDiveDamage: { value: 34 }, birdDiveDamage: { value: 90 }
  });
  Object.assign(player, {
    form: 'bird', position: new THREE.Vector3(6, 0, 0), visualHeight: 7, diveStart: new THREE.Vector3(), diveEnd: new THREE.Vector3(),
    diveState: 'ready', diveCooldown: 0, hp: 50, maxHp: 100, mp: 50, maxMp: 100, eggHealScale: 1, mimicStunScale: 1, stun() {},
    game: {
      shake: 0, playSfx: (name, options) => sounds.push({ name, time, ...options }),
      spawnDiveWarning() {}, spawnDiveImpact() {}, hasSynergy: () => false
    }
  });
  const egg = {
    position: new THREE.Vector3(), dead: false, claimed: false, hp: 200,
    takeDamage(amount) { this.hp -= amount * (this.bossType?.damageScale?.(this) ?? 1); if (this.hp <= 0) this.dead = true; },
    ...target
  };
  try {
    player.startDive(egg);
    while (player.diveState !== 'ready') { time += 1 / 60; player.updateDive(1 / 60); }
  } finally { Object.assign(Config.audio, saved); }
  return sounds;
}
const names = sounds => sounds.map(sound => sound.name);

test('a dive on an egg whooshes once as it drops, then gulps once on landing', () => {
  const sounds = dive({ hp: 20 });
  assert.deepEqual(names(sounds), ['birdDive', 'birdGulp']);
  const fall = sounds[1].time - sounds[0].time;
  assert.ok(Math.abs(fall - Config.player.birdDiveDuration) < 0.04, `fall ${fall}`);
});

test('a dive on a boss thumps only when the full hit lands and the boss still stands', () => {
  assert.deepEqual(names(dive({ isMother: true })), ['birdDive', 'diveHit']);
  assert.deepEqual(names(dive({ isMother: true, hp: 10 })), ['birdDive']); // 割れる音が鳴る
  assert.deepEqual(names(dive({ isMother: true, bossType: { damageScale: () => 0.5 } })), ['birdDive']); // 弾かれた「カン」
  assert.deepEqual(names(dive({ isMother: true, bossType: { damageScale: () => 0 } })), ['birdDive']);
  assert.deepEqual(names(dive({ isMother: true, bossType: { damageScale: () => 1.8 } })), ['birdDive', 'diveHit']);
});

test('a mimic egg gives no gulp, and a dive called off before the drop is silent', () => {
  assert.deepEqual(names(dive({ isMimic: true })), ['birdDive']);
  assert.deepEqual(names(dive({ get dead() { return true; } })), []);
});

test('diveSfx: false or newSfx: false is silent, as before', () => {
  assert.deepEqual(dive({ hp: 20 }, { diveSfx: false }), []);
  assert.deepEqual(dive({ isMother: true }, { newSfx: false }), []);
});

test('the three sounds are registered and exist in both folders', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  for (const [name, file] of Object.entries({ birdDive: 'bird_dive', birdGulp: 'bird_gulp', diveHit: 'dive_hit' })) {
    assert.ok(main.includes(`${name}: '${file}'`), name);
    for (const dir of ['sfx', 'sfx-normalized']) assert.ok(existsSync(new URL(`../assets/audio/${dir}/${file}.wav`, import.meta.url)), `${dir}/${file}`);
  }
});
