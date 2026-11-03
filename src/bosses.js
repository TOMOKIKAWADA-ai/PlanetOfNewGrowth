// 章ごとのボスの種類。ステージ設定（src/campaign.js の STAGES）の `boss` でここの種類を選ぶ。
// ボスの体は今のところすべて母卵の卵（Egg の isMother）を使い、動きだけを種類ごとに差し替える。
// 新しいボスは docs/enemy-boss-design.md の表に沿って、ここに1種ずつ足す。
import { Config } from './config.js';

export const BOSS_TYPES = Object.freeze({
  // 第1章のボス。一定の間隔で地面を走る衝撃波を出す。鳥形態なら当たらない。
  motherEgg: Object.freeze({
    id: 'motherEgg',
    // 出撃前の孵化予報（src/forecast.js）に出す一言。
    forecast: '動かない。地面を走る衝撃波は、鳥形態で浮けば当たらない',
    shockwave: true,
    update(egg, dt) {
      egg.updateMotherShockwave(dt);
    }
  }),
  // 第5章のボス。衝撃波に加えて、近くの卵を光の管でつないで吸い、吸いきると回復する。
  // 吸い終わる前にプレイヤーが卵を壊せば（陸は鳥、水中は魚で食べるのが速い）、その分は回復できない。
  thirstMother: Object.freeze({
    id: 'thirstMother',
    name: '渇きの母',
    forecast: '周りの卵を吸って回復する。光の管でつながった卵を、鳥や魚で先に食べよう',
    shockwave: true,
    update(egg, dt) {
      egg.updateMotherShockwave(dt);
      updateThirstDrain(egg, dt);
    }
  }),
  // 第2章のボス。衝撃波は出さず、プレイヤーをゆっくり追う。数秒ごとに立ち止まって卵を産み、そのあいだだけ殻が開く。
  // 殻が閉じているあいだは攻撃がほとんど効かない。触れるとダメージ（鳥形態で浮いていれば当たらない）。
  pursuer: Object.freeze({
    id: 'pursuer',
    name: '追い手',
    forecast: 'ゆっくり追ってくる。立ち止まって卵を産むあいだだけ殻が開く。止まった瞬間に撃とう',
    update(egg, dt) {
      updatePursuer(egg, dt);
    },
    damageScale(egg) {
      return pursuerDamageScale(egg.pursuit?.state, Config.boss.pursuer);
    }
  }),
  // 第3章のボス。水の中に潜っているあいだは攻撃が効かず、プレイヤーへ向けてオタマジャクシの列を流す。
  // 魚形態で3回噛みつくと浮上して気絶し、そのあいだは攻撃がよく効く（人間形態で撃つ・バースト）。
  floodgateMother: Object.freeze({
    id: 'floodgateMother',
    name: '水門の母',
    forecast: '潜っているあいだは攻撃が効かない。魚形態で3回噛みつくと浮上して気絶する',
    prefersWater: true,
    update(egg, dt) {
      updateFloodgate(egg, dt);
    },
    damageScale(egg) {
      return floodgateDamageScale(egg.floodgate?.state, Config.boss.floodgateMother);
    },
    fishBite(egg) {
      return floodgateBite(egg);
    }
  }),
  // 第4章のボス。光の糸でつながった三つ子（体は母卵を3つ。spawnCount だけ並べて置く）。
  // 1体を倒しても倒れるだけで、reviveSeconds 以内に残りを全部倒さないと起き上がる。衝撃波は立っている姉妹が順番に出す。
  swarmMother: Object.freeze({
    id: 'swarmMother',
    name: '群れの母',
    forecast: '光の糸でつながった三つ子。1体だけ倒しても、10秒以内に残りを倒さないと起き上がる',
    spawnCount: Config.boss.swarmMother.count,
    shockwave: true,
    update(egg, dt) {
      updateSwarmMember(egg, dt);
    },
    onLethal(egg) {
      return swarmOnLethal(egg);
    }
  })
});

export const DEFAULT_BOSS = 'motherEgg';

// まだ作っていないボス（白蓮の核など）を指定した章は、母卵の動きで戦う。
export function getBossType(id) {
  return BOSS_TYPES[id] ?? BOSS_TYPES[DEFAULT_BOSS];
}

export function isBossImplemented(id) {
  return Object.hasOwn(BOSS_TYPES, id);
}

// 画面に出すボスの名前。種類に `name` があればそれ（例: 追い手）、なければ章の motherName（母卵・白蓮の核）。
// 各ボスを作るときに `name` を足す（2026-10-25 ユーザー承認）。
export function getBossName(stage) {
  const type = isBossImplemented(stage?.boss) ? BOSS_TYPES[stage.boss] : null;
  return type?.name ?? stage?.motherName ?? '母卵';
}

// 渇きの母が吸う卵: 近い順に count 個まで。第5章は水辺なので、水中の卵（魚で噛める）も吸う。
export function pickDrainTargets(eggs, center, range, count) {
  const rangeSq = range * range;
  const candidates = [];
  for (const egg of eggs) {
    if (egg.dead || egg.isMother) continue;
    const dx = egg.position.x - center.x;
    const dz = egg.position.z - center.z;
    const distanceSq = dx * dx + dz * dz;
    if (distanceSq <= rangeSq) candidates.push({ egg, distanceSq });
  }
  candidates.sort((a, b) => a.distanceSq - b.distanceSq);
  return candidates.slice(0, count).map((entry) => entry.egg);
}

export function drainHealAmount(maxHp, consumedCount, healRatioPerEgg) {
  return maxHp * healRatioPerEgg * consumedCount;
}

// idle → (間隔が来たら近くの卵を選ぶ) → draining → (吸い終わりに残っている卵だけ回復に変える) → idle
export function updateThirstDrain(mother, dt) {
  const game = mother.game;
  if (game.state !== 'playing') return;
  const cfg = Config.boss.thirstMother;
  const thirst = mother.thirst ??= { state: 'idle', timer: cfg.firstDelay, targets: [] };
  thirst.timer -= dt;
  if (thirst.timer > 0) return;
  if (thirst.state === 'draining') {
    const consumed = thirst.targets.filter((egg) => !egg.dead);
    for (const egg of consumed) game.consumeEggForBoss(egg);
    const heal = Math.min(drainHealAmount(mother.maxHp, consumed.length, cfg.healRatioPerEgg), mother.maxHp - mother.hp);
    mother.hp += heal;
    game.onThirstDrainEnd(mother, consumed.length, thirst.targets.length, heal);
    thirst.state = 'idle';
    thirst.targets = [];
    thirst.timer = cfg.interval;
    return;
  }
  const targets = pickDrainTargets(game.eggs, mother.position, cfg.range, cfg.count);
  if (targets.length === 0) {
    thirst.timer = cfg.retryDelay;
    return;
  }
  thirst.state = 'draining';
  thirst.timer = cfg.drainSeconds;
  thirst.targets = targets;
  game.onThirstDrainStart(mother, targets, cfg.drainSeconds);
}

export function pursuerDamageScale(state, cfg) {
  return state === 'laying' ? cfg.openDamageScale : cfg.closedDamageScale;
}

// 追い手の一歩: プレイヤーへ向かって step だけ進む。建物に当たるなら x・z の片方だけで滑る。どちらも塞がれていれば止まる。
export function pursuerStep(from, target, step, stopDistance, isBlocked) {
  const dx = target.x - from.x;
  const dz = target.z - from.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= stopDistance || distance === 0) return null;
  const move = Math.min(step, distance - stopDistance);
  const mx = dx / distance * move;
  const mz = dz / distance * move;
  for (const [x, z] of [[mx, mz], [mx, 0], [0, mz]]) {
    if (x === 0 && z === 0) continue;
    const next = { x: from.x + x, z: from.z + z };
    if (!isBlocked(next)) return next;
  }
  return null;
}

// chasing → (間隔が来たら立ち止まって後ろに卵を産む) → laying（殻が開く） → chasing
export function updatePursuer(mother, dt) {
  const game = mother.game;
  if (game.state !== 'playing') return;
  const cfg = Config.boss.pursuer;
  const pursuit = mother.pursuit ??= { state: 'chasing', timer: cfg.firstLayDelay, contactTimer: 0, walk: 0 };
  const player = game.player;
  pursuit.timer -= dt;
  pursuit.contactTimer = Math.max(0, pursuit.contactTimer - dt);
  if (pursuit.state === 'laying') {
    if (pursuit.timer <= 0) {
      pursuit.state = 'chasing';
      pursuit.timer = cfg.layInterval;
      game.onPursuerLayEnd?.(mother);
    }
  } else if (pursuit.timer <= 0) {
    pursuit.state = 'laying';
    pursuit.timer = cfg.layDuration;
    game.onPursuerLayStart?.(mother, cfg.layDuration);
  } else if (player && !player.dead) {
    const limit = Config.map.radius - cfg.mapMargin;
    const next = pursuerStep(mother.position, player.position, cfg.speed * dt, cfg.stopDistance,
      (point) => Math.hypot(point.x, point.z) > limit || game.isBlockedByBuilding(point, cfg.bodyRadius));
    if (next) {
      mother.position.x = next.x;
      mother.position.z = next.z;
      pursuit.walk += dt;
    }
  }
  if (player && !player.dead && player.form !== 'bird' && pursuit.contactTimer <= 0) {
    const dx = player.position.x - mother.position.x;
    const dz = player.position.z - mother.position.z;
    if (dx * dx + dz * dz <= cfg.contactRadius * cfg.contactRadius) {
      pursuit.contactTimer = cfg.contactCooldown;
      player.takeDamage(cfg.contactDamage);
    }
  }
}

export function floodgateDamageScale(state, cfg) {
  return state === 'surfaced' ? cfg.surfacedDamageScale : cfg.submergedDamageScale;
}

function floodgateState(mother, cfg) {
  return mother.floodgate ??= { state: 'submerged', timer: 0, bites: 0, streamTimer: cfg.firstStreamDelay, surfaces: 0 };
}

// 魚形態の噛みつき。潜っているときだけ数え、bitesToSurface 回で浮上する。噛めたら true（噛みつきの間隔は呼び出し側）。
export function floodgateBite(mother) {
  const cfg = Config.boss.floodgateMother;
  const flood = floodgateState(mother, cfg);
  if (flood.state !== 'submerged') return false;
  flood.bites += 1;
  if (flood.bites >= cfg.bitesToSurface) {
    flood.state = 'surfaced';
    flood.timer = cfg.stunSeconds;
    flood.bites = 0;
    flood.surfaces += 1;
    mother.game.onFloodgateSurface?.(mother, cfg.stunSeconds);
  } else {
    mother.game.onFloodgateBite?.(mother, flood.bites, cfg.bitesToSurface);
  }
  return true;
}

// submerged（攻撃が効かない。streamInterval ごとに列を流す） → (3回噛まれる) → surfaced（気絶） → submerged
export function updateFloodgate(mother, dt) {
  const game = mother.game;
  if (game.state !== 'playing') return;
  const cfg = Config.boss.floodgateMother;
  const flood = floodgateState(mother, cfg);
  if (flood.state === 'surfaced') {
    flood.timer -= dt;
    if (flood.timer <= 0) {
      flood.state = 'submerged';
      flood.streamTimer = cfg.streamAfterSubmerge;
      game.onFloodgateSubmerge?.(mother);
    }
    return;
  }
  flood.streamTimer -= dt;
  if (flood.streamTimer <= 0) {
    flood.streamTimer = cfg.streamInterval;
    game.onFloodgateStream?.(mother, cfg.streamCount);
  }
}

// 群れの母の姉妹をつなぐ。members の順に衝撃波の番が回る。
export function linkSwarm(members) {
  const swarm = { members, shockwaveOwner: members[0] ?? null, downs: 0, revives: 0 };
  for (const egg of members) {
    egg.swarm = swarm;
    egg.swarmDown = false;
    egg.swarmDownTimer = 0;
  }
  return swarm;
}

export function swarmStanding(swarm, except = null) {
  return swarm.members.filter((egg) => egg !== except && !egg.dead && !egg.swarmDown);
}

// 姉妹の HP が 0 になったとき。ほかに立っている姉妹がいれば倒れるだけ（true を返し、壊れない）。
// 最後の1体なら、倒れている姉妹もまとめて壊し、false を返して通常の撃破（勝利）に進ませる。
export function swarmOnLethal(egg) {
  const swarm = egg.swarm;
  if (!swarm) return false;
  const cfg = Config.boss.swarmMother;
  const standing = swarmStanding(swarm, egg);
  if (standing.length > 0) {
    egg.swarmDown = true;
    egg.swarmDownTimer = cfg.reviveSeconds;
    egg.hp = 0;
    swarm.downs += 1;
    if (swarm.shockwaveOwner === egg) handOverShockwave(swarm, standing, cfg);
    egg.game.onSwarmMemberDown?.(egg, standing.length, cfg.reviveSeconds);
    return true;
  }
  for (const sister of swarm.members) {
    if (sister === egg || sister.dead) continue;
    sister.dead = true;
    sister.game.onSwarmMemberFinish?.(sister);
  }
  return false;
}

function handOverShockwave(swarm, standing, cfg) {
  const order = swarm.members;
  const from = order.indexOf(swarm.shockwaveOwner);
  let next = null;
  for (let i = 1; i <= order.length && !next; i++) {
    const candidate = order[(from + i) % order.length];
    if (standing.includes(candidate)) next = candidate;
  }
  swarm.shockwaveOwner = next;
  if (next) {
    next.shockwaveState = 'idle';
    next.shockwaveTimer = Math.max(next.shockwaveTimer ?? 0, cfg.handoverDelay);
  }
}

// 倒れている姉妹は起き上がりを待つ。立っている姉妹は、衝撃波の番なら母卵と同じ衝撃波を出し、出し終えたら次の姉妹へ番を渡す。
export function updateSwarmMember(egg, dt) {
  const game = egg.game;
  if (game.state !== 'playing' || !egg.swarm) return;
  const swarm = egg.swarm;
  const cfg = Config.boss.swarmMother;
  if (egg.swarmDown) {
    egg.swarmDownTimer -= dt;
    if (egg.swarmDownTimer > 0) return;
    egg.swarmDown = false;
    egg.swarmDownTimer = 0;
    egg.hp = egg.maxHp * cfg.reviveHpRatio;
    swarm.revives += 1;
    if (!swarm.shockwaveOwner) {
      swarm.shockwaveOwner = egg;
      egg.shockwaveState = 'idle';
      egg.shockwaveTimer = cfg.handoverDelay;
    }
    game.onSwarmMemberRevive?.(egg);
    return;
  }
  if (swarm.shockwaveOwner !== egg) return;
  const wasWarning = egg.shockwaveState === 'warning';
  egg.updateMotherShockwave(dt);
  if (wasWarning && egg.shockwaveState === 'idle') {
    const interval = egg.shockwaveTimer;
    handOverShockwave(swarm, swarmStanding(swarm), cfg);
    if (swarm.shockwaveOwner && swarm.shockwaveOwner !== egg) swarm.shockwaveOwner.shockwaveTimer = interval;
  }
}

// 姉妹を置く場所: center を囲む正三角形（count 体）。isBlocked なら少し内側へ寄せ、だめなら center に置く。
export function swarmPositions(center, count, spread, rotation, isBlocked) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const angle = rotation + i / count * Math.PI * 2;
    let point = null;
    for (const scale of [1, 0.75, 0.5]) {
      const candidate = { x: center.x + Math.sin(angle) * spread * scale, z: center.z + Math.cos(angle) * spread * scale };
      if (!isBlocked(candidate)) { point = candidate; break; }
    }
    points.push(point ?? { x: center.x, z: center.z });
  }
  return points;
}

// 列の並び: 母からプレイヤーの方へ、start から spacing おきに count 匹。プレイヤーと重なっていれば +z 向き。
export function floodgateStreamPoints(from, toward, count, start, spacing) {
  let dx = toward.x - from.x;
  let dz = toward.z - from.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.01) { dx = 0; dz = 1; } else { dx /= length; dz /= length; }
  const points = [];
  for (let i = 0; i < count; i++) {
    const distance = start + i * spacing;
    points.push({ x: from.x + dx * distance, z: from.z + dz * distance });
  }
  return { direction: { x: dx, z: dz }, points };
}

// 水のステージのボス共通の大波（マップ全体）。魚形態で潜っていれば当たらない。それ以外はどこにいても当たる。
// idle →（間隔が来て canStart のとき。だめなら retryDelay 後にもう一度）→ warning →（warning 秒）→ 大波 → idle
// 予告中に stunned（水門の母の浮上など）になったら取りやめる。戻り値は 'warn' / 'strike' / 'cancel' / null。
export function updateTide(tide, dt, cfg, { canStart, stunned }) {
  if (tide.state === 'warning' && stunned) {
    tide.state = 'idle';
    tide.timer = cfg.retryDelay;
    return 'cancel';
  }
  tide.timer -= dt;
  if (tide.timer > 0) return null;
  if (tide.state === 'warning') {
    tide.state = 'idle';
    tide.timer = cfg.interval;
    tide.strikes += 1;
    return 'strike';
  }
  if (!canStart || stunned) {
    tide.timer = cfg.retryDelay;
    return null;
  }
  tide.state = 'warning';
  tide.timer = cfg.warning;
  return 'warn';
}

export function createTideState(cfg) {
  return { state: 'idle', timer: cfg.firstDelay, strikes: 0 };
}

export function tideHitsPlayer(player) {
  return !player.dead && player.form !== 'fish';
}

// 母卵の衝撃波（予告から着弾まで）と大波の予告が重ならないか。衝撃波を出さないボスはいつでもよい。
export function tideClearOfShockwave(mother, cfg, shockwaveInterval) {
  if (!mother.bossType?.shockwave) return true;
  if (mother.shockwaveState === 'warning') return false;
  return mother.shockwaveTimer > cfg.warning + cfg.shockwaveGap
    && mother.shockwaveTimer < shockwaveInterval - cfg.shockwaveGap;
}
