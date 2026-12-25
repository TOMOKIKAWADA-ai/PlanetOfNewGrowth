// 白蓮の核（E15）の吸い込みが、動き方ごとにどれだけ痛いかを数値で確かめる（A33、2026-12-24）。
// ブラウザやボットを使わず、ゲームと同じ lotusAttackStep / lotusInhalePull で核の攻撃 1 周だけを動かす。
// 敵・弾・水・建物・MP は無い。無敵時間（0.18 秒）は噛む間隔より短いので入れていない。プレイヤーの速さは強化なしの値。1 フレームの順番は「移動 → 吸い込み」。
// 使い方: node scripts/sim-lotus.mjs [--pullHuman 1.4] [--pullBird 7.5] [--bite 4] [--reaction 0.35]
// 出力: 動き方ごとの「噛まれた回数」「減る HP（第6章の被ダメージ倍率込み）」「一番近づいた距離」。
import { Config } from '../src/config.js';
import { lotusAttackStep, lotusInhalePull } from '../src/bosses.js';
import { getStage } from '../src/campaign.js';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const base = Config.boss.whiteLotusCore;
const cfg = {
  ...base, inhalePullHuman: arg('pullHuman', base.inhalePullHuman), inhalePullBird: arg('pullBird', base.inhalePullBird),
  inhaleBiteRadius: arg('bite', base.inhaleBiteRadius)
};
// 吸い込みが始まってから（または予兆から）動き出すまでの遅れ
const reaction = arg('reaction', 0.35);
const dt = 1 / 60;
const chapterScale = (getStage(6).damageTakenScale ?? 1) * (Config.player.damageTakenScale ?? 1);

// 核は原点で、最初は x 軸の上にいる。want は「外向き・横向き」の行きたい向き（0,0 は止まる）。
// 鳥はゲームと同じく止まれず、常に前へ飛び、向きは birdTurnRate までしか変えられない。facing は最初の向き（外向き・横向き）。
const patterns = [
  { name: '人間・その場で撃つ', form: 'human', starts: [4.5, 5, 6, 8], want: () => [0, 0] },
  { name: '人間・吸われたら外へ歩く', form: 'human', starts: [4.5, 5, 6], want: (t) => t > reaction ? [1, 0] : [0, 0] },
  { name: '人間・横に歩き続ける', form: 'human', starts: [4.5, 5, 6], want: () => [0, 1] },
  { name: '鳥・核へ向かって飛ぶ', form: 'bird', starts: [4.5, 5, 6, 12, 20], facing: [-1, 0], want: () => [-1, 0] },
  { name: '鳥・核へ向かう途中で外へ逃げる', form: 'bird', starts: [6, 12, 20], facing: [-1, 0], want: (t) => t > reaction ? [1, 0] : [-1, 0] },
  { name: '鳥・核の周りを回る', form: 'bird', starts: [6, 12, 20], facing: [0, 1], want: () => [0, 1] }
];

function simulate(pattern, start, speed, damageScale) {
  const lotus = { state: 'open', attack: 'rest', attackTimer: 0, next: 'inhale', inhaleBiteTimer: 0, stats: { shockwaves: 0, inhales: 0 } };
  let x = start;
  let z = 0;
  let bites = 0;
  let nearest = start;
  let since = 0;
  let face = pattern.facing ? Math.atan2(pattern.facing[1], pattern.facing[0]) : 0;
  for (let i = 0; i < 60 * 20; i++) {
    const event = lotusAttackStep(lotus, dt, cfg);
    if (event === 'inhaleEnd') break;
    if (lotus.attack !== 'inhale') continue;
    const [out, side] = pattern.want(since);
    since += dt;
    const before = Math.hypot(x, z) || 1e-6;
    const wantX = (x * out - z * side) / before;
    const wantZ = (z * out + x * side) / before;
    if (pattern.form === 'bird') {
      const turn = Math.atan2(wantZ, wantX) - face;
      const diff = Math.atan2(Math.sin(turn), Math.cos(turn));
      const maxTurn = Config.player.birdTurnRate * dt;
      face += Math.max(-maxTurn, Math.min(maxTurn, diff));
      x += Math.cos(face) * speed * dt;
      z += Math.sin(face) * speed * dt;
    } else {
      x += wantX * speed * dt;
      z += wantZ * speed * dt;
    }
    const distance = Math.hypot(x, z);
    const pull = lotusInhalePull(distance, pattern.form, dt, cfg);
    x -= x / distance * pull;
    z -= z / distance * pull;
    nearest = Math.min(nearest, Math.hypot(x, z));
    // ゲーム（applyLotusInhale）と同じく、引く前の距離で噛むかを決める
    lotus.inhaleBiteTimer -= dt;
    if (distance <= cfg.inhaleBiteRadius && lotus.inhaleBiteTimer <= 0) {
      lotus.inhaleBiteTimer = cfg.inhaleBiteInterval;
      bites++;
    }
  }
  return { bites, damage: bites * cfg.inhaleDamage * damageScale, nearest };
}

console.log(`吸い込み ${cfg.inhaleSeconds} 秒、引く速さ 人間 ${cfg.inhalePullHuman}／鳥 ${cfg.inhalePullBird}、噛む距離 ${cfg.inhaleBiteRadius}、1 噛み ${cfg.inhaleDamage}×${chapterScale}（章と全体の倍率。キャラごとの倍率は下の数字に入れてある）、反応 ${reaction} 秒。人間の弾が卵に届く距離は ${Config.player.specialEggRange}`);
for (const id of ['tsukimi', 'akame', 'kiichigo']) {
  const profile = Config.characters?.[id] ?? {};
  const damageScale = chapterScale * (profile.damageTakenMultiplier ?? 1);
  const speeds = { human: profile.humanSpeed ?? Config.player.humanSpeed, bird: profile.birdSpeed ?? Config.player.birdSpeed };
  console.log(`\n${id}（人間 ${speeds.human}／鳥 ${speeds.bird}、HP ${profile.maxHp ?? Config.player.maxHp}）`);
  for (const pattern of patterns) {
    const cells = pattern.starts.map((start) => {
      const r = simulate(pattern, start, speeds[pattern.form], damageScale);
      return `${start}→${r.nearest.toFixed(1)}: ${r.bites}回 -${Math.round(r.damage * 10) / 10}`;
    });
    console.log(`  ${pattern.name}: ${cells.join(' | ')}`);
  }
}
