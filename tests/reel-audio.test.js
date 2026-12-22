import test from 'node:test';
import assert from 'node:assert/strict';
import { planReel, soundsFromLog } from '../scripts/promo/reel-audio.mjs';

const play = (t, id, src, extra = {}) => ({ t, ev: 'play', id, src, volume: 0.5, rate: 1, at: 0, loop: false, ...extra });

test('the sound log becomes sounds with their end and volume changes', () => {
  const sounds = soundsFromLog([
    play(1, 1, '/assets/audio/bgm/boss.mp3', { loop: true, volume: 0 }),
    { t: 1.5, ev: 'volume', id: 1, volume: 0.42 },
    play(2, 2, '/assets/audio/sfx/egg.wav'),
    { t: 3, ev: 'pause', id: 1 },
    play(4, 2, '/assets/audio/sfx/egg.wav')
  ]);
  assert.equal(sounds.length, 3);
  assert.equal(sounds[0].end, 3);
  assert.deepEqual(sounds[0].volumes, [[1, 0], [1.5, 0.42]]);
  assert.equal(sounds[1].end, null);
});

test('effects move to reel time and music runs on over a cut until the track changes', () => {
  const sounds = soundsFromLog([
    play(0, 1, '/bgm/land.mp3', { loop: true }),
    play(11, 2, '/sfx/a.wav'),
    play(15, 3, '/sfx/outside.wav'),
    play(21, 4, '/sfx/b.wav', { rate: 0.55 }),
    { t: 30, ev: 'pause', id: 1 },
    play(30, 5, '/bgm/boss.mp3', { loop: true })
  ]);
  const plan = planReel([[10, 13], [20, 24], [40, 42]].map(([start, end]) => ({ sounds, start, end })));
  assert.deepEqual(plan.effects.map(effect => [effect.src, effect.at, effect.rate]), [['/sfx/a.wav', 1, 1], ['/sfx/b.wav', 4, 0.55]]);
  assert.deepEqual(plan.music.map(part => [part.src, part.from, part.to]), [['/bgm/land.mp3', 0, 7], ['/bgm/boss.mp3', 7, 9]]);
  assert.equal(plan.seconds, 9);
});

test('a line still ringing from an earlier scene stops when the next line starts', () => {
  const sounds = soundsFromLog([
    play(1.8, 1, '/assets/audio/voice/akame/a.mp3'),
    play(11, 2, '/assets/audio/voice/akame/b.mp3')
  ]);
  const { effects } = planReel([{ sounds, start: 0, end: 2 }, { sounds, start: 10, end: 13 }]);
  assert.equal(effects[0].stopAt, 3);
  assert.equal(effects[1].stopAt, Infinity);
});
