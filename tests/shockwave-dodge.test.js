import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Config } from '../src/config.js';
import { STAGES } from '../src/campaign.js';
import { clamp, horizontalDistanceSq } from '../src/math.js';
import { dodgesShockwave, shockwaveDodgedText, shockwaveDodgeWord, shockwaveHint } from '../src/shockwave-dodge.js';
import { Hud } from '../src/ui.js';
import { botSource } from '../scripts/bot-seed.mjs';

// A13: 水の中で魚形態になっていれば、ボスの衝撃波は当たらない（陸の鳥形態と同じ）。
function withFishDodge(value, run) {
  const saved = Config.egg.fishDodgesShockwave;
  Config.egg.fishDodgesShockwave = value;
  try { return run(); } finally { Config.egg.fishDodgesShockwave = saved; }
}

// main.js はブラウザ用で読み込めないので、衝撃波の関数だけを本物のソースから取り出して動かす。
const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const method = source.match(/\n {2}spawnMotherShockwave\([\s\S]*?\n {2}\}\n/)[0].trim();
const spawnMotherShockwave = new Function('THREE', 'clamp', 'horizontalDistanceSq', 'dodgesShockwave', 'shockwaveDodgedText',
  `return { ${method} }.spawnMotherShockwave;`)(THREE, clamp, horizontalDistanceSq, dodgesShockwave, shockwaveDodgedText);

function fireAt(form, { change, distance = 10 } = {}) {
  const hits = [];
  const messages = [];
  const player = {
    form, dead: false, position: new THREE.Vector3(distance, 0, 0), shockwaveDamageScale: 0.7,
    takeDamage(amount, options) { hits.push({ amount, options }); }
  };
  const game = {
    motherShockwaveTexture: { image: {} }, player, scene: { add() {} }, effects: [], shake: 0,
    playSfx() {}, spawnRingEffect() {}, spawnParticleBurst() {}, showMessage(text) { messages.push(text); }
  };
  const { motherShockwaveRange: range, motherShockwaveDamage: damage, motherShockwaveDuration: duration } = Config.egg;
  spawnMotherShockwave.call(game, new THREE.Vector3(), range, damage, duration);
  const [effect] = game.effects;
  if (change) player.form = change;
  while (effect.life > 0) effect.update(effect, 1 / 30);
  return { hits, messages };
}

test('the real shockwave hits a human once, and misses a bird or a diving fish', () => {
  const human = fireAt('human');
  assert.equal(human.hits.length, 1);
  assert.ok(Math.abs(human.hits[0].amount - Config.egg.motherShockwaveDamage * 0.7) < 1e-9);
  assert.deepEqual(fireAt('bird'), { hits: [], messages: ['鳥形態：衝撃波無効'] });
  assert.deepEqual(fireAt('fish'), { hits: [], messages: ['魚形態：衝撃波無効'] });
});

test('diving after the wave has left the boss still counts, up to the moment it arrives', () => {
  assert.equal(fireAt('human', { change: 'fish' }).hits.length, 0);
  assert.equal(fireAt('fish', { change: 'human' }).hits.length, 1);
});

test('fishDodgesShockwave: false brings back the old rule, with only the bird safe', () => {
  withFishDodge(false, () => {
    assert.equal(fireAt('fish').hits.length, 1);
    assert.equal(fireAt('bird').hits.length, 0);
    assert.equal(shockwaveHint('human', true), '鳥形態で飛べばかわせる');
    assert.equal(shockwaveDodgeWord(), '鳥');
  });
});

test('the warning tells the player what to do where they stand', () => {
  const warn = (form, inWater) => {
    let shown;
    Hud.prototype.showBossWarning.call({
      game: { stage: STAGES[6], player: { position: {} }, isWaterPosition: () => inWater },
      bossWarningName: Hud.prototype.bossWarningName,
      showMessage(text) { shown = text; }
    }, 1.6, form);
    return shown.split('\n');
  };
  assert.deepEqual(warn('human', true), ['WARNING', '白蓮の核の衝撃波', '今すぐ変身！ 魚形態で潜ればかわせる']);
  assert.equal(warn('human', false)[2], '鳥形態で飛べばかわせる');
  assert.equal(warn('fish', true)[2], '潜っていれば地を這う波は届かない');
  // 鳥は水の上でも飛び越えられる
  assert.equal(warn('bird', true)[2], '飛んでいれば地を這う波は届かない');
});

test('the bot dives for a shockwave while in the water instead of walking ashore', async () => {
  const hooks = 'this.loadWaterStageProps(); this.loadBackgroundObjects(); this.spawnInitialEggs(); const placementIndex = this.backgroundObjects.length;';
  const injected = botSource(hooks, 1).match(/window\.__botTools = [\s\S]*?\n(?=\s*window\.__botTest)/)?.[0];
  process.env.PLAYWRIGHT_MODULE ??= 'node:fs'; // the import only needs something to require; no browser is started
  const { installBot, botOptions } = await import('../scripts/bot-play.mjs');
  const saved = { window: globalThis.window, raf: globalThis.requestAnimationFrame };
  const noop = () => {};
  const run = () => {
    const boss = { position: { x: 0, y: 0, z: 0 }, dead: false, isMother: true, shockwaveState: 'warning', hp: 100, maxHp: 100 };
    const player = {
      position: { x: 2, y: 0, z: 0 }, form: 'human', mp: 50, maxMp: 100, hp: 100, maxHp: 100, diveTarget: null, diveState: 'ready',
      seeds: [], burst: 0, burstCooldownTimer: 0, level: 1, findNearestEgg: () => null, trySpecialEggShot: noop, startDive: noop, takeDamage: noop, addXp: noop
    };
    const game = {
      player, bossEggs: [boss], motherEgg: boss, eggs: [], enemies: [], elapsed: 185, state: 'playing', isWaterStage: true, isWaterPosition: () => true,
      getBossTargets: () => [boss], spawnEnemyFromEgg: noop, onEggDestroyed: noop, playSfx: noop, playVoice: noop, showMessage: noop,
      spawnMotherShockwave: noop, onLotusPetalBroken: noop, clearSwarmbirdsByBurst: noop, onCrierCry: noop, onPlayerGrabbed: noop,
      onTideStrike: noop, onPlayerStunned: noop, nextStageBeat: 0, render: noop, update() { this.outcome = { victory: false }; }
    };
    const pressed = [];
    let heading = 0;
    const input = { setTouchMovement(x) { heading = Math.sign(x); }, pressTouchAction: (action) => pressed.push(action), releaseTouchAction: noop };
    globalThis.window = { __botTest: { game, input, Config } };
    new Function(injected)();
    globalThis.requestAnimationFrame = noop;
    installBot({ ...botOptions, seed: 1, speed: 1 });
    game.frame();
    return { pressed, heading, attempts: globalThis.window.__botStats.shockwaves.dodgeAttempts };
  };
  try {
    // ボスから 2（いつもの間合い 2.5 より近い）: 新しい決まりでは離れて間合いを取り、前の決まりではボスの立つ陸へ急ぐ
    assert.deepEqual(run(), { pressed: ['transform'], heading: 1, attempts: 1 });
    assert.equal(withFishDodge(false, run).heading, -1);
  } finally {
    globalThis.window = saved.window;
    globalThis.requestAnimationFrame = saved.raf;
  }
});
