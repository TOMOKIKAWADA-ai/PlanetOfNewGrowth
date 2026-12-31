// A68 (2026-12-31): why does the bot reach a white lotus petal and still not break it? Counts, only while the core is
// closed, what the egg shot aimed at, how long the crowd pushed the bot away, and what kept it from taking off.
// createPetalWatch is copied into the test page as text (see bot-seed.mjs), so it must not use anything outside itself.
//
// All times are battle seconds. "near" = within 12 of the nearest living petal (the bot takes off for a boss from there),
// "reach" = within Config.player.specialEggRange (the egg shot's range).
export function createPetalWatch({ game, player, Config }) {
  const NEAR = 12;
  const CROWD = 9;
  const reach = Config.player.specialEggRange;
  const data = {
    closedSeconds: 0, nearSeconds: 0, reachSeconds: { human: 0, bird: 0, fish: 0 },
    // Egg shots fired while a petal was in reach: aimed at a petal, or at an ordinary egg that was closer.
    shots: { petal: 0, egg: 0 }, bulletsAtPetal: 0, bulletsHitPetal: 0,
    // Dives started within "near": onto a petal, or onto something else.
    dives: { petal: 0, other: 0 },
    petalHpLost: {},
    // pushedSeconds: human form, near, further than the bot wants to be, and the crowd turned the stick away from the petal.
    // pushedOut: times it left the egg shot's reach that way. crowd: enemies within 9 while pushed (average).
    pushedSeconds: 0, pushedOut: 0, crowdSum: 0,
    // Human form and near: seconds each thing would have stopped a take-off for the petal. They can overlap; free = none.
    grounded: { seconds: 0, water: 0, lowMp: 0, bossFar: 0, free: 0 }
  };
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const lotusOf = () => (game.bossEggs ?? []).find(body => !body.dead && body.lotusRole === 'core')?.lotus ?? null;
  const nearest = () => {
    const lotus = lotusOf();
    if (!lotus || lotus.state !== 'closed') return null;
    let best = null;
    for (const petal of lotus.petals) {
      if (petal.dead) continue;
      const d = flat(petal.position, player.position);
      if (!best || d < best.d) best = { petal, d };
    }
    return best;
  };

  let shotTarget = null;
  const findNearestEgg = player.findNearestEgg;
  player.findNearestEgg = function (...args) {
    shotTarget = findNearestEgg.apply(this, args);
    return shotTarget;
  };
  const trySpecialEggShot = player.trySpecialEggShot;
  player.trySpecialEggShot = function (...args) {
    const at = nearest();
    const ready = !(this.specialTimer > 0);
    shotTarget = null;
    const result = trySpecialEggShot.apply(this, args);
    if (at && at.d <= reach && ready && this.specialTimer > 0 && shotTarget) {
      if (shotTarget.lotusRole === 'petal') {
        data.shots.petal++;
        data.bulletsAtPetal += Math.max(1, this.seeds?.length ?? 1);
      } else data.shots.egg++;
    }
    return result;
  };
  const startDive = player.startDive;
  player.startDive = function (target, ...rest) {
    const at = nearest();
    const before = this.diveTarget;
    const result = startDive.call(this, target, ...rest);
    if (at && at.d <= NEAR && this.diveTarget && this.diveTarget !== before) data.dives[this.diveTarget.lotusRole === 'petal' ? 'petal' : 'other']++;
    return result;
  };
  const watched = new WeakSet();
  const watchPetal = (petal) => {
    if (watched.has(petal)) return;
    watched.add(petal);
    const takeDamage = petal.takeDamage;
    petal.takeDamage = function (amount, source, ...rest) {
      const closed = this.lotus?.state === 'closed';
      const before = Math.max(0, this.hp);
      const result = takeDamage.call(this, amount, source, ...rest);
      const lost = before - Math.max(0, this.hp);
      if (closed && lost > 0) {
        const key = source ?? 'other';
        data.petalHpLost[key] = (data.petalHpLost[key] ?? 0) + lost;
        if (key === 'special') data.bulletsHitPetal++;
      }
      return result;
    };
  };

  let move = null;
  let pushedLast = false;
  let inReachLast = false;
  return {
    data,
    // From steer(): the crowd's share of the stick, the whole stick (before it is cut to length 1), the distance it wants.
    steered(crowd, total, desired) { move = { crowd, total, desired }; },
    // Once per bot step, after steering. bossDistance: distance to the boss body the take-off rule looks at (null = none).
    tick(dt, bossDistance) {
      const steered = move;
      move = null;
      for (const petal of lotusOf()?.petals ?? []) watchPetal(petal);
      const at = nearest();
      if (!at) { pushedLast = false; inReachLast = false; return; }
      data.closedSeconds += dt;
      const human = player.form === 'human';
      const inReach = at.d <= reach;
      if (inReach) data.reachSeconds[player.form] = (data.reachSeconds[player.form] ?? 0) + dt;
      if (human && inReachLast && !inReach && pushedLast) data.pushedOut++;
      inReachLast = human && inReach;
      pushedLast = false;
      if (at.d > NEAR) return;
      data.nearSeconds += dt;
      if (!human) return;
      if (steered && at.d > steered.desired) {
        const toward = (v) => v.x * (at.petal.position.x - player.position.x) + v.z * (at.petal.position.z - player.position.z);
        if (toward(steered.crowd) < 0 && toward(steered.total) < 0) {
          pushedLast = true;
          data.pushedSeconds += dt;
          data.crowdSum += dt * game.enemies.filter(enemy => !enemy.dead && flat(enemy.position, player.position) <= CROWD).length;
        }
      }
      const water = Boolean(game.isWaterStage && game.isWaterPosition(player.position));
      const lowMp = player.mp <= player.maxMp * 0.45;
      const bossFar = bossDistance === null || bossDistance >= NEAR;
      data.grounded.seconds += dt;
      if (water) data.grounded.water += dt;
      if (lowMp) data.grounded.lowMp += dt;
      if (bossFar) data.grounded.bossFar += dt;
      if (!water && !lowMp && !bossFar) data.grounded.free += dt;
    },
    summary() {
      const round = (value) => Math.round(value * 10) / 10;
      const rounded = (table) => Object.fromEntries(Object.entries(table).map(([key, value]) => [key, round(value)]));
      const { crowdSum, ...rest } = data;
      return {
        ...rest, closedSeconds: round(data.closedSeconds), nearSeconds: round(data.nearSeconds), pushedSeconds: round(data.pushedSeconds),
        reachSeconds: rounded(data.reachSeconds), petalHpLost: rounded(data.petalHpLost), grounded: rounded(data.grounded),
        crowd: data.pushedSeconds ? round(crowdSum / data.pushedSeconds) : null
      };
    }
  };
}

// The boss body the bot's take-off rule measures its distance to. 'first' is the rule used until 2026-12-31: the first
// living body in the list, which for the lotus can be the petal on the far side of the ring (16 away) from the one the
// bot stands beside. 'nearest' takes the closest one; an open core comes before the petals left, as in steer().
// Also copied into the page as text.
export function pickBossBody(targets, position, rule) {
  if (rule !== 'nearest') return targets[0] ?? null;
  const core = targets.find(body => body.lotusRole === 'core');
  if (core) return core;
  let best = null;
  let bestD2 = Infinity;
  for (const body of targets) {
    const d2 = (body.position.x - position.x) ** 2 + (body.position.z - position.z) ** 2;
    if (d2 < bestD2) { best = body; bestD2 = d2; }
  }
  return best;
}
