// Auto-play bot (backlog A1): plays the 4-minute stage in a real browser and writes metrics as JSON.
// Like check-story.mjs, state access is injected only into intercepted test responses, never into the app.
//
//   npm run dev -- --port 5183
//   node scripts/bot-play.mjs --runs 3 --character tsukimi --stage 1 --speed 4
//   node scripts/bot-play.mjs --runs 1 --stage 3 --start 170 --record promo/YYYY-MM-DD/raw
//   node scripts/bot-play.mjs --runs 3 --stage 2 --carry 1:pumpGuard
//   node scripts/bot-play.mjs --runs 3 --stage 4 --style human   (A28: plays close like a person; default "keep")
//   node scripts/bot-play.mjs --runs 3 --stage 5 --style human --rootHunt 1 --rootRange 5   (A64: goes after root suckers)
//   node scripts/bot-play.mjs --runs 3 --stage 3 --character akame --style human --shellBurst 1   (A31: bursts on split shells)
//   node scripts/bot-play.mjs --runs 4 --stage 2 --flock clear   (A32: how to answer swarm birds: ignore / land / clear)
//   node scripts/bot-play.mjs --runs 4 --stage 6 --inhale human --petal crier,hand   (A33: the white lotus core)
//   node scripts/bot-play.mjs --runs 9 --stage 6 --bossPick nearest   (A68: results[].lotus.watch = what happens beside a petal)
//
// --carry (backlog A17) starts the chapter with carry-over picks from earlier chapters, as if they had been chosen
// on the result screen: "<chapter>:<rewardId>[+<upgradeId>]" separated by commas, e.g. "1:waterLine+multishot,2:sharpSeeds".
// "1:+multishot" carries only the upgrade. The picks are written to localStorage before the page loads.
//
// --record <dir> (backlog B6-1) plays in real time, saves a WebM per run to <dir> and an events JSON
// (mother egg, bursts, dives, shockwave dodges, great waves, mimic stuns, crier cries, hand grabs) with offsets into the video, for scripts/promo/cut-highlights.mjs.
// The JSON also holds a log of every sound the game played (B6-5), so the reel can be given its sound back
// (scripts/promo/reel-audio.mjs), and the times of two magenta flashes that line the video up with the log.
//
// Env: PLAYWRIGHT_MODULE (path to playwright), BOT_TEST_URL, BOT_TEST_BROWSER (default msedge).
import { createRequire } from 'node:module';
import { botSource } from './bot-seed.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, arg, index, list) => {
  if (arg.startsWith('--')) pairs.push([arg.slice(2), list[index + 1]]);
  return pairs;
}, []));
const runs = Number(args.runs ?? 3);
const characterId = args.character ?? 'tsukimi';
const stageId = Number(args.stage ?? 1);
// Simulation steps of 1/30 s per animation frame. Only the simulated time is measured; FPS is the real rAF rate.
const speed = Number(args.speed ?? 4);
const seedBase = Number(args.seed ?? 1);
// --dodge 0 disables transforming (bird on land, fish in the water) during the mother egg's shockwave warning (to compare with older runs).
const dodge = args.dodge !== '0';
// --shake 0 keeps the bot from transforming to shake off a hand's grab (E11), to compare.
const shake = args.shake !== '0';
// --mimic 0 keeps the bot blind to mimic eggs (A15): it then dives onto them like any other egg, as before 2026-11-16.
const mimicAware = args.mimic !== '0';
// --bossRange <distance> is how far a human-form bot stands from the boss (A18, 2026-11-17). The egg shot only reaches
// Config.player.specialEggRange (6), so the old 9 left the boss untouched between bursts; --bossRange 9 gives the old behaviour.
const bossRange = Number(args.bossRange ?? 5);
// --chase 0 turns off the stronger pull back to a far-away boss (A18): without it the crowd pushes the bot 40-90 away
// from the boss for 20-30 s at a time and the boss's HP stands still.
const chase = args.chase !== '0';
// --thirst 1 makes the bot go for the eggs the thirst mother (chapter 5) is draining and break them in bird form on land
// or fish form in water, to deny her heal (A20, 2026-11-19). Off by default so the numbers stay comparable with older runs.
const thirstDeny = args.thirst === '1';
// --fly 0 brings back the old, sparing use of bird form (take off only at 70% MP with 3 eggs near, never just for the boss).
// The default (2026-11-19, the user: the bot hardly uses bird form in the video) takes off at 45% MP with 2 eggs near,
// or to dive on a boss within 12. On a water map the eased rule only applies on land, where a transform gives a bird
// (in the water it would give a fish), and during the boss only to dive on the boss.
const fly = args.fly !== '0';
// --pursuerTiming 1 (A22, 2026-11-24): against chapter 2's pursuer, keep pursuerFar away while its shell is closed
// (clearing the crowd and eggs) and close in to pursuerNear only while it lays (shell open). Bird dives on it also wait
// for the open shell. On by default since 2026-11-30 (A51); --pursuerTiming 0 gives the older behaviour for comparing
// with chapter 2 numbers from before that day. Only chapter 2's boss has a pursuit, so other chapters are unaffected.
const pursuerTiming = args.pursuerTiming !== '0';
const pursuerFar = Number(args.pursuerFar ?? 9);
const pursuerNear = Number(args.pursuerNear ?? 4);
const pursuerRush = Number(args.pursuerRush ?? 4);
// --crierHunt 1 (A26, 2026-11-25): play like a human who has spotted a crier (chapter 4+): while no boss is up, head for
// the nearest crier within crierSeek and take off to dive on it once it is within crierTakeOff (MP 30% or more).
// Off by default so the numbers stay comparable with older runs.
const crierHunt = args.crierHunt === '1';
const crierSeek = Number(args.crierSeek ?? 25);
const crierTakeOff = Number(args.crierTakeOff ?? 8);
// --style human (A28, 2026-12-18): play closer, like a person does. The default bot ("keep", the old behaviour) is pushed
// away by every enemy within 9 and only ever heads for eggs or the boss, so it rarely meets the close-range species
// (footprints, criers, hands, the root suckers' dry circles). "human" only sidesteps enemies inside styleFlee (3.5),
// and when no egg is within styleEggSeek (14) and no boss is up it walks toward the nearest enemy and holds about
// styleEngage (6, half the auto-shot's reach) from it, fighting on one spot instead of running laps.
const style = args.style === 'human' ? 'human' : 'keep';
const styleFlee = Number(args.styleFlee ?? 3.5);
const styleEngage = Number(args.styleEngage ?? 6);
const styleEggSeek = Number(args.styleEggSeek ?? 14);
// --rootHunt 1 (A64, 2026-12-20): play like a person who has spotted a root sucker (chapter 5+). While no boss is up and
// the bot is in human form, it walks to the nearest rooted root sucker within rootSeek (20) and holds rootRange from it
// (5 by default: inside its dry circle once the circle has grown past 5, so the auto-shot's nearest target is the root),
// and it does not take off to dive on eggs while such a root is near. Off by default so older numbers stay comparable.
const rootHunt = args.rootHunt === '1';
const rootSeek = Number(args.rootSeek ?? 20);
const rootRange = Number(args.rootRange ?? 5);
// --shellBurst 1 (A31, 2026-12-21): play like a person who saves the burst for split shells (chapter 3+). With the
// burst full, wait until a whole (unsplit) split shell is within shellBurstRange (10, inside the 12 burst reach) and
// fire then, so the shell splits; after shellBurstHold (15) seconds of waiting, fire anyway. Off by default.
const shellBurst = args.shellBurst === '1';
const shellBurstRange = Number(args.shellBurstRange ?? 10);
const shellBurstHold = Number(args.shellBurstHold ?? 15);
// --flock <ignore|land|clear> (A32, 2026-12-23): how the bot answers swarm birds (chapter 2+). "ignore" (default, the
// old behaviour) flies for eggs whatever is around. "land" turns back to human as soon as birds hunt it and does not take
// off again for flockWait (4) seconds. "clear" does not take off for eggs while a flock is alive within flockSeek (14)
// and shoots it down first. Shockwave dodges and dives on a close boss are not held back.
const flock = ['land', 'clear'].includes(args.flock) ? args.flock : 'ignore';
const flockSeek = Number(args.flockSeek ?? 14);
const flockWait = Number(args.flockWait ?? 4);
// --inhale human lands on the warning. --inhale retreat also steers away from the core.
// "ignore" (default) keeps the original behaviour.
const inhale = ['human', 'retreat'].includes(args.inhale) ? args.inhale : 'ignore';
// --petal <species,species> (A33): break the lotus petals that hatch these species first, in this order
// (footprint, swarmbird, splitshell, crier, hand, rootsucker), then the nearest. Default: always the nearest.
const petalOrder = (args.petal ?? '').split(',').filter(Boolean);
// --bossPick nearest (A68): with several boss bodies up (the swarm mother, the lotus petals), decide the take-off by the
// distance to the nearest one. Default "first" keeps the original rule (the first living body in the list).
const bossPick = args.bossPick === 'nearest' ? 'nearest' : 'first';
const recordDir = args.record ?? null;
// --start <seconds> skips the stage clock ahead (e.g. 170 to record or check a chapter's boss without the first three minutes).
const startAt = Number(args.start ?? 0);
const carrySpec = args.carry ?? '';
const carryEntries = Object.fromEntries(carrySpec.split(',').filter(Boolean).map(part => {
  const [chapter, picks = ''] = part.split(':');
  const [rewardId, upgradeId] = picks.split('+');
  return [chapter, { ...(rewardId ? { rewardId } : {}), ...(upgradeId ? { upgradeId } : {}) }];
}));
const baseURL = process.env.BOT_TEST_URL || 'http://127.0.0.1:5183';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

// Runs before the page loads (--record only): logs each sound the game starts, stops or fades. All game sound goes
// through Audio elements, so wrapping play / pause / volume is enough. Times are performance.now() in seconds.
function logAudio() {
  const log = window.__audioLog = [];
  const ids = new WeakMap();
  let nextId = 1;
  const add = (audio, ev, extra) => {
    if (!ids.has(audio)) ids.set(audio, nextId++);
    log.push({ t: Math.round(performance.now()) / 1000, ev, id: ids.get(audio), ...extra });
  };
  const proto = HTMLMediaElement.prototype;
  const { play, pause } = proto;
  const volume = Object.getOwnPropertyDescriptor(proto, 'volume');
  proto.play = function (...rest) {
    if (this.paused || this.ended) {
      add(this, 'play', { src: new URL(this.src).pathname, volume: Math.round(this.volume * 1000) / 1000, rate: this.playbackRate, at: this.currentTime, loop: this.loop });
    }
    return play.apply(this, rest);
  };
  proto.pause = function (...rest) {
    if (!this.paused) add(this, 'pause');
    return pause.apply(this, rest);
  };
  Object.defineProperty(proto, 'volume', {
    ...volume,
    set(value) {
      if (!this.paused && value !== this.volume) add(this, 'volume', { volume: Math.round(value * 1000) / 1000 });
      volume.set.call(this, value);
    }
  });
}

// Shows a magenta screen for a moment and returns when it was painted (performance.now() in seconds).
function flashScreen() {
  return new Promise(resolve => {
    const cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#ff00ff';
    document.body.append(cover);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const at = performance.now() / 1000;
      setTimeout(() => { cover.remove(); resolve(at); }, 240);
    }));
  });
}

// Runs inside the page. Seeded Math.random keeps runs comparable; the bot reads game state and drives
// the same touch-input entry points the on-screen stick uses.
export function installBot({ speed, seed, dodge, shake, mimicAware, realtime, startAt, bossRange, chase, thirstDeny, fly, pursuerTiming, pursuerFar, pursuerNear, pursuerRush, crierHunt, crierSeek, crierTakeOff, style, styleFlee, styleEngage, styleEggSeek, rootHunt, rootSeek, rootRange, shellBurst, shellBurstRange, shellBurstHold, flock, flockSeek, flockWait, inhale, petalOrder, bossPick }) {
  let state = seed >>> 0 || 1;
  const simulationRandom = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const { game, input, Config } = window.__botTest;
  const player = game.player;
  if (startAt > game.elapsed) game.elapsed = startAt;
  const stats = {
    samples: [], upgrades: [], damageTaken: 0, maxEggs: 0, maxEnemies: 0, birdSeconds: 0, airSeconds: 0,
    transforms: 0, bursts: 0, frames: 0, realStart: performance.now(), motherSpawnedAt: null
  };
  stats.eggKills = {};
  const point = body => [body.position.x, body.position.z];
  stats.initial = { player: point(player), eggs: game.eggs.map(point), enemies: game.enemies.map(point) };
  stats.inRange = 0;
  stats.refills = [];
  stats.proximity = { close: 0, near: 0, distSum: 0, distTime: 0 };
  // A30/A64: root suckers seen by the bot. insideSeconds counts human-form time inside any dry circle (full MP or not,
  // unlike the game's drySeconds), huntSeconds the time spent heading for a root (--rootHunt 1). Each entry of roots is
  // one root sucker: when it hatched, rooted, died and the circle's radius when it died.
  stats.roots = { list: [], insideSeconds: 0, huntSeconds: 0 };
  const rootInfo = new Map();
  // A31: split shells. Each entry of shells.list is one whole shell (hatched, died, and how: 'burst' split it, 'shot'
  // killed it whole); halves the same for the halves a burst left. heldSeconds is the time the burst was held for a
  // shell (--shellBurst 1).
  stats.shells = { list: [], halves: [], heldSeconds: 0, heldFired: 0, timeoutFired: 0 };
  const shellInfo = new Map();
  // A32: swarm bird flocks. Each entry of flocks.list is one flock: hatched, first hunt and wiped out (battle time), and
  // how its birds died. huntSeconds: bird-form time with at least one bird hunting; onScreenSeconds: of that, with a
  // hunting bird inside the view; sizeSum / sizeCount: how much of the screen height one world unit covers at a hunting bird.
  // heldSeconds: time a take-off for eggs was held back by a flock (--flock clear / land).
  stats.flocks = { list: [], huntSeconds: 0, onScreenSeconds: 0, sizeSum: 0, sizeCount: 0, heldSeconds: 0, landings: 0 };
  const flockInfo = new Map();
  let inFlockBurst = false;
  let lastFlockLandAt = -Infinity;
  const clearSwarmbirdsByBurst = game.clearSwarmbirdsByBurst;
  game.clearSwarmbirdsByBurst = function (...args) {
    inFlockBurst = true;
    try { return clearSwarmbirdsByBurst.apply(this, args); } finally { inFlockBurst = false; }
  };
  // A33: the white lotus core. petals: which petal broke when (battle time) and the species it hatched. During the inhale
  // (its warning not included): seconds, seconds in bird form, and seconds inside the core's bite radius.
  // landings: birds turned back to human for the inhale (--inhale human).
  stats.lotus = { petals: [], inhaleSeconds: 0, inhaleBirdSeconds: 0, biteZoneSeconds: 0, landings: 0, openSeconds: 0, openNearSeconds: 0 };
  const onLotusPetalBroken = game.onLotusPetalBroken;
  game.onLotusPetalBroken = function (petal, ...rest) {
    stats.lotus.petals.push({ species: petal.lotusSpecies, t: Math.round(game.elapsed * 10) / 10, form: player.form });
    return onLotusPetalBroken.call(this, petal, ...rest);
  };
  const lotusOf = () => (game.bossEggs ?? []).find(body => !body.dead && body.lotusRole === 'core')?.lotus ?? null;
  const inhaleActive = () => ['inhaleWarning', 'inhale'].includes(lotusOf()?.attack);
  const wantedPetal = () => {
    if (!petalOrder.length) return null;
    const lotus = lotusOf();
    if (!lotus || lotus.state !== 'closed') return null;
    for (const species of petalOrder) {
      const petal = lotus.petals.find(body => !body.dead && body.lotusSpecies === species);
      if (petal) return petal;
    }
    return null;
  };
  // A68: what the bot does beside a petal while the core is closed (scripts/bot-petals.mjs, put into the page by bot-seed.mjs).
  const { createPetalWatch, pickBossBody } = window.__botTools;
  const petalWatch = stats.petalWatch = createPetalWatch({ game, player, Config });
  // The living boss body the take-off rules look at.
  const bossBody = () => {
    const bosses = (game.bossEggs ?? []).filter(body => !body.dead);
    return bosses.find(body => body.shockwaveState === 'warning') ?? wantedPetal()
      ?? pickBossBody(bosses.filter(body => !body.swarmDown && (!game.getBossTargets || game.getBossTargets().includes(body))), player.position, bossPick);
  };
  const birdsHunting = () => player.form === 'bird' && (game.swarmFlocks ?? []).some(f => f.birds.some(b => !b.dead && b.swarm.mode === 'hunt'));
  const flockNear = () => (game.swarmFlocks ?? []).some(f => f.birds.some(b => !b.dead
    && (b.position.x - player.position.x) ** 2 + (b.position.z - player.position.z) ** 2 < flockSeek * flockSeek));
  let burstFullSince = null;
  let lastBurst = null; // the burst mark's kills: enemies killed within 1.2 s, so the reel can pick the biggest burst
  let lastShellDecideAt = null;
  // Player stats at the start, to confirm carry-over picks (--carry) took effect.
  stats.startStats = {
    maxHp: player.maxHp, maxMp: player.maxMp, shieldCharges: player.shieldCharges,
    humanSpeed: Math.round(player.humanSpeed * 100) / 100, autoDamage: Math.round(player.autoDamage * 100) / 100
  };
  stats.damageAfterMother = 0;
  stats.shockwaves = { fired: 0, reached: 0, dodged: 0, dodgeAttempts: 0 };
  // A15: mimic eggs seen (by their fast pulse, read as isMimic), dives called off during the warning, and mimics shot in human form.
  stats.mimic = { seen: 0, diveAborts: 0, shot: 0 };
  const seenMimics = new WeakSet();
  let lastMimicAbortAt = -Infinity;
  // The eggs the thirst mother is draining right now (only when --thirst 1). Nearest first.
  const drainTarget = () => {
    if (!thirstDeny) return null;
    const drainer = (game.bossEggs ?? []).find(body => !body.dead && body.thirst?.state === 'draining');
    if (!drainer) return null;
    let best = null;
    let bestD2 = Infinity;
    for (const egg of drainer.thirst.targets) {
      if (egg.dead) continue;
      const d2 = (egg.position.x - player.position.x) ** 2 + (egg.position.z - player.position.z) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = egg; }
    }
    if (best && game.thirstStats.drains !== lastDrain) {
      // Distance to the nearest drained egg when the drain starts, to see whether the eggs are reachable at all.
      lastDrain = game.thirstStats.drains;
      stats.thirstReach.push(Math.round(Math.sqrt(bestD2) * 10) / 10);
    }
    return best ? { egg: best, d2: bestD2 } : null;
  };
  let lastDrain = null;
  stats.thirstReach = [];
  const spawnMotherShockwave = game.spawnMotherShockwave;
  game.spawnMotherShockwave = function (...args) {
    stats.shockwaves.fired++;
    return spawnMotherShockwave.apply(this, args);
  };
  const playSfx = game.playSfx;
  game.playSfx = function (name, ...rest) {
    if (name === 'motherImpact') stats.shockwaves.reached++;
    return playSfx.call(this, name, ...rest);
  };
  const showMessage = game.showMessage;
  game.showMessage = function (text, ...rest) {
    if (typeof text === 'string' && text.includes('衝撃波無効')) {
      stats.shockwaves.dodged++;
      stats.events?.push({ type: 'shockwaveDodge', t: Math.round(game.elapsed * 10) / 10, video: Math.round(performance.now()) / 1000 });
    }
    return showMessage.call(this, text, ...rest);
  };
  // B3-10 (2026-12-01): which voice lines were asked for and when (battle time), to see how often each one plays.
  stats.voiceLog = [];
  const playVoice = game.playVoice;
  game.playVoice = function (eventName, ...rest) {
    const audio = playVoice.call(this, eventName, ...rest);
    if (audio) stats.voiceLog.push({ event: eventName, t: Math.round(game.elapsed * 10) / 10 });
    return audio;
  };
  const onEggDestroyed = game.onEggDestroyed;
  game.onEggDestroyed = function (egg, source) {
    if (!egg.isMother) stats.eggKills[source ?? 'other'] = (stats.eggKills[source ?? 'other'] ?? 0) + 1;
    if (egg.isMimic && source !== 'mimicBurst' && stats.mimic) stats.mimic.shot++;
    return onEggDestroyed.call(this, egg, source);
  };
  // Offsets are from navigation start, which is close to where Playwright's video begins.
  stats.events = [];
  const mark = (type, extra = {}) => stats.events.push({
    type, t: Math.round(game.elapsed * 10) / 10, video: Math.round(performance.now()) / 1000, form: game.player?.form, ...extra
  });
  // A26: the nearest crier within `range` (only when --crierHunt 1 and no boss is up), and how long each crier lived.
  const huntCrier = range => {
    if (!crierHunt || (game.bossEggs ?? []).some(body => !body.dead)) return null;
    let best = null;
    let bestD2 = range * range;
    for (const enemy of game.enemies) {
      if (enemy.dead || enemy.type !== 'crier') continue;
      const d2 = (enemy.position.x - player.position.x) ** 2 + (enemy.position.z - player.position.z) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = enemy; }
    }
    return best;
  };
  // A52: how often an egg was due to hatch, and how often the enemy cap swallowed it (hurrying eggs does nothing then).
  // A60 (2026-12-14): split by 30-second bucket and by pacing phase, and say why it was blocked: the phase's enemyCap, or
  // the enemyMax pause (Config.map.spawnCapPauseSeconds after the field hit 120).
  // A61 (2026-12-16): blockedByRefill = stopped by the refill-rate limit (Config.map.refillLimit), not by the cap itself.
  stats.hatches = { due: 0, blocked: 0, blockedByPause: 0, blockedByRefill: 0, byBucket: {}, byPacing: {}, capSeconds: 0 };
  const hatchRow = (table, key) => (table[key] ??= { due: 0, blocked: 0 });
  const spawnEnemyFromEgg = game.spawnEnemyFromEgg;
  game.spawnEnemyFromEgg = function (egg) {
    const paused = this.enemySpawnPauseTimer > 0;
    const refillBefore = this.refillStats?.blocked ?? 0;
    const spawned = spawnEnemyFromEgg.call(this, egg);
    if ((this.refillStats?.blocked ?? 0) > refillBefore) stats.hatches.blockedByRefill += 1;
    const rows = [stats.hatches, hatchRow(stats.hatches.byBucket, Math.floor(this.elapsed / 30) * 30),
      hatchRow(stats.hatches.byPacing, this.pacingState?.phase ?? 'none')];
    for (const row of rows) {
      row.due += 1;
      if (!spawned) row.blocked += 1;
    }
    if (!spawned && paused) stats.hatches.blockedByPause += 1;
    return spawned;
  };
  const crierBorn = new Map();
  stats.crierLifetimes = [];
  const onCrierCry = game.onCrierCry;
  game.onCrierCry = function (crier) {
    mark('crierCry');
    return onCrierCry.call(this, crier);
  };
  const onPlayerGrabbed = game.onPlayerGrabbed;
  game.onPlayerGrabbed = function (...args) {
    mark('handGrab');
    return onPlayerGrabbed.apply(this, args);
  };
  const onTideStrike = game.onTideStrike;
  game.onTideStrike = function (...args) {
    mark('tide', { dodged: player.form === 'fish' });
    return onTideStrike.apply(this, args);
  };
  const onPlayerStunned = game.onPlayerStunned;
  game.onPlayerStunned = function (...args) {
    mark('mimicStun');
    return onPlayerStunned.apply(this, args);
  };
  // A2 diagnosis: where the player's HP goes (by enemy type or attack), kills and XP over time.
  // Enemy.update is wrapped lazily so damage dealt inside it is attributed to that enemy's type;
  // anything else falls back to the calling function's name from the stack.
  stats.kills = 0;
  stats.killsByType = {};
  stats.xpGained = 0;
  stats.damageBySource = {};
  stats.damageLog = [];
  let damageSource = null;
  const wrapEnemyPrototype = (enemy) => {
    const proto = Object.getPrototypeOf(enemy);
    if (!proto || proto.__botWrapped) return;
    proto.__botWrapped = true;
    const update = proto.update;
    proto.update = function (...args) {
      const previous = damageSource;
      // A31: the halves of a split shell are counted apart from the whole shells.
      damageSource = this.type === 'splitshell' && this.splitHalf ? 'splitshellHalf' : this.type;
      try { return update.apply(this, args); } finally { damageSource = previous; }
    };
    const die = proto.die;
    proto.die = function (reward, ...rest) {
      if (!this.dead && this.type === 'rootsucker' && rootInfo.has(this)) {
        const info = rootInfo.get(this);
        info.diedAt = Math.round(game.elapsed * 10) / 10;
        info.radius = Math.round((this.root?.radius ?? 0) * 10) / 10;
        info.killed = Boolean(reward);
      }
      if (!this.dead && this.type === 'splitshell' && shellInfo.has(this)) {
        const info = shellInfo.get(this);
        info.diedAt = Math.round(game.elapsed * 10) / 10;
        info.how = !reward ? 'removed' : (rest.length ? rest[0] : reward) === false ? 'burst' : 'shot';
      }
      if (!this.dead && this.type === 'swarmbird' && flockInfo.has(this.swarm?.flock)) {
        const how = !reward ? 'removed' : inFlockBurst ? 'burst' : 'shot';
        flockInfo.get(this.swarm.flock)[how]++;
      }
      if (!this.dead && reward) {
        stats.kills++;
        stats.killsByType[this.type] = (stats.killsByType[this.type] ?? 0) + 1;
      }
      return die.call(this, reward, ...rest);
    };
  };
  const stackSource = () => {
    const frames = (new Error().stack ?? '').split('\n').slice(3);
    for (const frame of frames) {
      const name = frame.trim().match(/^at (?:async )?([\w$.<>]+) /)?.[1];
      if (!name || name.includes('takeDamage')) continue;
      if (name.includes('checkPlayerHit')) return 'projectile';
      if (/Shockwave/i.test(name)) return 'motherShockwave';
      if (/Inhale/i.test(name)) return 'lotusInhale';
      // The shockwave hits from its effect's update(), an object literal in main.js.
      if (name === 'Object.update' && frame.includes('/src/main.js')) return 'motherShockwave';
      return name.replace(/^Game\./, '');
    }
    return 'unknown';
  };
  const playerTakeDamage = player.takeDamage;
  player.takeDamage = function (...args) {
    const before = this.hp;
    const result = playerTakeDamage.apply(this, args);
    const lost = before - this.hp;
    if (lost > 0) {
      const source = damageSource ?? stackSource();
      stats.damageBySource[source] = (stats.damageBySource[source] ?? 0) + lost;
      stats.damageLog.push({ t: Math.round(game.elapsed * 10) / 10, source, amount: Math.round(lost * 10) / 10 });
    }
    return result;
  };
  const addXp = player.addXp;
  player.addXp = function (amount, ...rest) {
    stats.xpGained += amount;
    return addXp.call(this, amount, ...rest);
  };
  let lastDiveState = player.diveState;
  let lastBossNearMark = -Infinity;
  let lastBossFallen = 0;
  let lastHp = player.hp;
  let nextSample = 0;
  let pendingRelease = null;
  let lastWarningAt = -Infinity;

  const press = (action) => {
    input.pressTouchAction(action);
    pendingRelease = action;
  };

  // The boss's great wave on water stages: during the warning, head for the nearest water and dive as a fish.
  const tideWarning = () => game.tide?.state === 'warning';
  function nearestWater() {
    const p = player.position;
    for (let r = 1.5; r <= 30; r += 1.5) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const point = { x: p.x + Math.sin(a) * r, y: 0, z: p.z + Math.cos(a) * r };
        if (Math.hypot(point.x, point.z) < Config.map.radius - 3 && game.isWaterPosition(point)) return point;
      }
    }
    return null;
  }

  // --rootHunt: the nearest rooted root sucker within rootSeek, only while in human form and no boss is up.
  function huntRoot() {
    if (!rootHunt || player.form !== 'human' || (game.bossEggs ?? []).some(body => !body.dead)) return null;
    let best = null;
    let bestD2 = rootSeek * rootSeek;
    for (const enemy of game.enemies) {
      if (enemy.dead || enemy.type !== 'rootsucker' || !enemy.root?.rooted) continue;
      const d2 = (enemy.position.x - player.position.x) ** 2 + (enemy.position.z - player.position.z) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = enemy; }
    }
    return best;
  }

  function steer() {
    // Caught by a vine: wiggle the stick left/right about 7 times a second, a human mashing pace.
    if (player.bindTimer > 0) {
      input.setTouchMovement(Math.floor(game.elapsed * 7) % 2 ? 1 : -1, 0);
      return;
    }
    const p = player.position;
    let mx = 0;
    let mz = 0;
    if (inhale === 'retreat' && inhaleActive()) {
      const core = lotusOf().core.position;
      const d = Math.hypot(p.x - core.x, p.z - core.z) || 1;
      if (d < 11) {
        input.setTouchMovement((p.x - core.x) / d, (p.z - core.z) / d);
        return;
      }
    }
    if (tideWarning() && player.form === 'human' && !game.isWaterPosition(p)) {
      const water = nearestWater();
      if (water) {
        const d = Math.hypot(water.x - p.x, water.z - p.z) || 1;
        input.setTouchMovement((water.x - p.x) / d, (water.z - p.z) / d);
        return;
      }
    }
    const human = style === 'human';
    const fleeD2 = human ? styleFlee * styleFlee : 81;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      const dx = p.x - enemy.position.x;
      const dz = p.z - enemy.position.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > fleeD2 || d2 < 1e-4) continue;
      const w = 1 / d2;
      mx += dx * w * 6;
      mz += dz * w * 6;
    }
    const crowd = { x: mx, z: mz };
    let wantedRange = 0;
    // The swarm mother (chapter 4) has three bodies: go for the nearest one still standing.
    let mother = null;
    let motherBest = Infinity;
    // The white lotus (chapter 6): once the core has opened, go for the core rather than the petals left.
    const bossTargets = game.getBossTargets ? game.getBossTargets() : [];
    const openCore = bossTargets.find(body => body.lotusRole === 'core') ?? wantedPetal();
    for (const body of openCore ? [openCore] : bossTargets) {
      const d2 = (body.position.x - p.x) ** 2 + (body.position.z - p.z) ** 2;
      if (d2 < motherBest) { motherBest = d2; mother = body; }
    }
    let target = mother;
    let engaging = false;
    const drain = drainTarget();
    if (drain) { target = drain.egg; mother = null; }
    if (!target) target = huntCrier(crierSeek);
    let rootTarget = false;
    if (!target) {
      const root = huntRoot();
      if (root) { target = root; rootTarget = true; }
    }
    if (!target) {
      let best = Infinity;
      for (const egg of game.eggs) {
        if (egg.dead) continue;
        const d2 = (egg.position.x - p.x) ** 2 + (egg.position.z - p.z) ** 2;
        if (mimicAware && egg.isMimic) {
          if (d2 < 225 && !seenMimics.has(egg)) { seenMimics.add(egg); stats.mimic.seen++; }
          // A bird must not drift over a mimic (the dive picks the nearest egg on its own); a human can shoot it safely.
          if (player.form !== 'human') {
            const range = Config.player.birdEggDetectRange + 1.5;
            if (d2 < range * range && d2 > 1e-4) {
              const d = Math.sqrt(d2);
              mx += ((p.x - egg.position.x) / d) * 2.5;
              mz += ((p.z - egg.position.z) / d) * 2.5;
            }
            continue;
          }
        }
        if (d2 < best) { best = d2; target = egg; }
      }
      // A28 human style: no egg close by, so pick a fight with the nearest enemy instead of wandering after far eggs.
      if (human && player.form === 'human' && best > styleEggSeek * styleEggSeek) {
        let foe = null;
        let foeD2 = Infinity;
        for (const enemy of game.enemies) {
          if (enemy.dead) continue;
          const d2 = (enemy.position.x - p.x) ** 2 + (enemy.position.z - p.z) ** 2;
          if (d2 < foeD2) { foeD2 = d2; foe = enemy; }
        }
        if (foe) { target = foe; engaging = true; }
      }
    }
    if (target) {
      const dx = target.position.x - p.x;
      const dz = target.position.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      // Humans shoot from range, so hold distance from the mother egg; birds dive onto targets.
      // The floodgate mother: swim right up to it while submerged (fish bites), stand within shot range while stunned.
      const flood = mother?.floodgate;
      // On a water map a boss that lives on land is hugged closely: the ground there is land, where a transform gives bird form for the shockwave.
      const landHug = game.isWaterStage && mother && !flood;
      const pursuit = pursuerTiming ? mother?.pursuit : null;
      const humanRange = pursuit ? (pursuit.state === 'laying' ? pursuerNear : pursuerFar) : landHug ? 2.5 : bossRange;
      const desired = flood ? (flood.state === 'submerged' ? 0 : 4.5) : player.form === 'human' && mother ? humanRange : rootTarget ? rootRange : engaging ? styleEngage : 0;
      wantedRange = desired;
      // The further the boss, the harder the bot heads back (up to 6x), so the crowd's push cannot carry it away.
      const chasePull = chase && mother ? Math.min(6, Math.max(1, (d - desired) / 6)) : 1;
      // A22: the open shell lasts only a few seconds, so rush in hard (the crowd's push would otherwise keep the bot out
      // of the egg shot's reach); while it is closed, only drift back toward pursuerFar without fighting the crowd.
      const pursuitBoost = pursuit ? (pursuit.state === 'laying' ? pursuerRush : 0.5) : 1;
      const pull = (d > desired ? chasePull * pursuitBoost : -0.6) * (flood?.state === 'submerged' ? 3 : 1);
      mx += (dx / d) * pull;
      mz += (dz / d) * pull;
    }
    // A shockwave is coming while in the water. Since A13 (2027-01-01) fish form dodges it, so decide() just dives.
    // With ?fishDodge=0 it cannot, so head for the boss (it stands on land on water maps) to get out of the water first.
    const warner = (game.bossEggs ?? []).find(body => !body.dead && body.shockwaveState === 'warning');
    if (dodge && !Config.egg.fishDodgesShockwave && warner && game.isWaterStage && game.isWaterPosition(p)) {
      const dx = warner.position.x - p.x;
      const dz = warner.position.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      mx += (dx / d) * 8;
      mz += (dz / d) * 8;
    }
    const radius = Math.hypot(p.x, p.z);
    const limit = Config.map.radius;
    if (radius > limit * 0.75) {
      mx -= (p.x / radius) * 1.5;
      mz -= (p.z / radius) * 1.5;
    }
    petalWatch.steered(crowd, { x: mx, z: mz }, wantedRange);
    const len = Math.hypot(mx, mz);
    if (len > 1e-3) input.setTouchMovement(mx / len, mz / len);
    else input.setTouchMovement(0, 0);
  }

  let lastFlockDecideAt = null;
  function decide() {
    if (pendingRelease) {
      input.releaseTouchAction(pendingRelease);
      pendingRelease = null;
      return;
    }
    const nearbyEggs = game.eggs.filter(egg => !egg.dead && !(mimicAware && egg.isMimic)
      && (egg.position.x - player.position.x) ** 2 + (egg.position.z - player.position.z) ** 2 < 225).length;
    const bosses = (game.bossEggs ?? []).filter(body => !body.dead);
    const mother = bossBody();
    // Stay airborne until the released wave has finished travelling, not just through the warning.
    if (mother?.shockwaveState === 'warning') lastWarningAt = game.elapsed;
    const waveActive = mother?.shockwaveState === 'warning'
      || game.elapsed - lastWarningAt < Config.egg.motherShockwaveWarning + Config.egg.motherShockwaveDuration + 0.2;
    const shockwaveComing = dodge && waveActive
      && (mother.position.x - player.position.x) ** 2 + (mother.position.z - player.position.z) ** 2
        < (Config.egg.motherShockwaveRange + 2) ** 2;
    // Right after calling off a mimic dive, stay human for a moment (and shoot it) instead of taking off onto it again.
    // A stricter rule (never take off with a mimic within 5.5) cut bird time from ~70 s to ~25 s and the bot fell to bullets.
    const mimicClose = mimicAware && game.elapsed - lastMimicAbortAt < 2.5;
    const flood = mother?.floodgate;
    const nearMother = mother && (mother.position.x - player.position.x) ** 2 + (mother.position.z - player.position.z) ** 2 < 49;
    if (tideWarning()) {
      if (player.form === 'bird' && player.diveState === 'ready') press('transform');
      else if (player.form === 'human' && game.isWaterPosition(player.position) && player.mp > 5) {
        stats.transforms++;
        press('transform');
      }
      return;
    }
    if (inhale !== 'ignore' && inhaleActive() && !shockwaveComing) {
      // A33: the core inhales: come down (a dive already under way has to finish first) and stay human until it is over.
      if (player.form === 'bird') {
        if (player.diveState === 'ready') { stats.lotus.landings++; press('transform'); }
        return;
      }
      if (player.form === 'human' && player.burst >= 100 && player.burstCooldownTimer <= 0) {
        stats.bursts++;
        mark('burst', { kills: 0 });
        lastBurst = { event: stats.events.at(-1), at: game.elapsed, kills: stats.kills };
        press('burst');
      }
      return;
    }
    const drain = drainTarget();
    const onLand = !game.isWaterStage || !game.isWaterPosition(player.position);
    const bossClose = mother && !mother.swarmDown && !flood
      && !(pursuerTiming && mother.pursuit && mother.pursuit.state !== 'laying')
      && (mother.position.x - player.position.x) ** 2 + (mother.position.z - player.position.z) ** 2 < 144;
    // On a water map, while a boss is up, fly only to dive on it (the eggs are left to the human-form shots): flying for
    // eggs there cost chapters 3 and 6 wins. On land maps flying for eggs during the boss keeps the damage taken down
    // (chapter 4: 82 against 198 without it). Never next to the floodgate mother: the rule below turns a bird back to
    // human there, and taking off again made it flap 160 times a run.
    const takeOffForBird = onLand && player.mp > player.maxMp * 0.45 && !(flood && nearMother)
      && (bossClose || (nearbyEggs >= 2 && !(mother && game.isWaterStage)));
    const crierNear = onLand && player.mp > player.maxMp * 0.3 && huntCrier(crierTakeOff);
    // --rootHunt: stay human (and keep shooting) while a rooted root sucker is near, instead of flying off for eggs.
    const rootNear = Boolean(huntRoot());
    // --flock: hold the take-off for eggs while a flock is close (clear), or shortly after one drove us down (land).
    const wantsEggs = player.form === 'human' && !bossClose && (takeOffForBird || (player.mp > player.maxMp * 0.7 && nearbyEggs >= 3));
    const flockHolds = !bossClose && ((flock === 'clear' && flockNear()) || (flock === 'land' && game.elapsed - lastFlockLandAt < flockWait));
    if (wantsEggs && flockHolds && lastFlockDecideAt !== null) stats.flocks.heldSeconds += game.elapsed - lastFlockDecideAt;
    lastFlockDecideAt = game.elapsed;
    // --shellBurst: with the burst ready, hold it until a whole split shell is within shellBurstRange (or the hold runs out).
    const burstReady = player.burst >= 100 && player.burstCooldownTimer <= 0;
    if (!burstReady) burstFullSince = null;
    else if (burstFullSince === null) burstFullSince = game.elapsed;
    const shellInReach = shellBurst && game.enemies.some(enemy => !enemy.dead && enemy.type === 'splitshell' && !enemy.splitHalf
      && (enemy.position.x - player.position.x) ** 2 + (enemy.position.z - player.position.z) ** 2 < shellBurstRange * shellBurstRange);
    const holdBurstForShell = shellBurst && burstReady && !mother && !shellInReach
      && game.elapsed - burstFullSince < shellBurstHold;
    if (holdBurstForShell && lastShellDecideAt !== null) stats.shells.heldSeconds += game.elapsed - lastShellDecideAt;
    lastShellDecideAt = game.elapsed;
    if (player.form === 'human') {
      if (drain && drain.d2 < 26 * 26 && player.mp > 5 && !shockwaveComing) {
        // A drained egg is close: take off (or dive in) to break it before the drain ends.
        stats.transforms++;
        mark('thirstDeny');
        press('transform');
      } else if (flood?.state === 'submerged' && nearMother && game.isWaterPosition(player.position) && player.mp > 8) {
        stats.transforms++;
        press('transform');
      } else if (shake && player.grabbedBy && player.mp > 5) {
        // Held by a hand (E11): transform to shake it off.
        stats.transforms++;
        press('transform');
      } else if (shockwaveComing && player.mp > 5) {
        stats.transforms++;
        stats.shockwaves.dodgeAttempts++;
        press('transform');
      } else if (player.burst >= 100 && player.burstCooldownTimer <= 0 && !holdBurstForShell
        && !((mother?.pursuit || mother?.floodgate) && (mother.bossType?.damageScale?.(mother) ?? 1) < 1)
        && !bosses.some(body => body.lotusRole === 'core' && body.lotus?.state === 'closed')) {
        // Keep the burst while the boss shrugs hits off (the pursuer's closed shell, the floodgate mother under water),
        // and for the white lotus core until it opens.
        stats.bursts++;
        if (shellBurst && burstFullSince !== null) {
          if (shellInReach) stats.shells.heldFired++;
          else stats.shells.timeoutFired++;
        }
        burstFullSince = null;
        mark('burst', { kills: 0 });
        lastBurst = { event: stats.events.at(-1), at: game.elapsed, kills: stats.kills };
        press('burst');
      } else if (crierNear && !mimicClose) {
        // A26: a crier is close: take off, the dive goes for it before the eggs.
        stats.transforms++;
        mark('crierHunt');
        press('transform');
      } else if (fly && takeOffForBird && !mimicClose && !rootNear && !flockHolds) {
        // Bird form on land: dive on the boss when it is close, or on two eggs or more.
        stats.transforms++;
        press('transform');
      } else if (player.mp > player.maxMp * 0.7 && nearbyEggs >= 3 && !mimicClose && !rootNear && !flockHolds) {
        stats.transforms++;
        press('transform');
      }
    } else if (mimicAware && player.form === 'bird' && player.diveState === 'warning' && player.diveTarget?.isMimic) {
      // The target pulses fast: call the dive off by turning back to human (the dive warning is 0.55 s).
      stats.mimic.diveAborts++;
      lastMimicAbortAt = game.elapsed;
      mark('mimicAbort');
      press('transform');
    } else if (flock !== 'ignore' && birdsHunting() && player.diveState === 'ready' && !shockwaveComing && !bossClose && !drain) {
      // A32: the flock has noticed: go back to human, it backs off.
      stats.flocks.landings++;
      lastFlockLandAt = game.elapsed;
      press('transform');
    } else if (player.form === 'fish' && flood?.state === 'surfaced') {
      press('transform');
    } else if (player.form === 'bird' && flood?.state === 'submerged' && nearMother && player.diveState === 'ready') {
      press('transform');
    } else if (player.mp < player.maxMp * 0.2 && player.diveState === 'ready' && !shockwaveComing && !drain && !(player.form === 'bird' && crierNear)) {
      press('transform');
    }
  }

  function tick(dt) {
    if (game.state === 'levelup') {
      const buttons = [...document.querySelectorAll('#upgradeChoices .upgrade, .upgrade')];
      if (buttons.length) {
        const pick = buttons[Math.floor(Math.random() * buttons.length)];
        stats.upgrades.push({ at: game.elapsed, level: player.level, title: pick.querySelector('b')?.textContent });
        pick.click();
      }
      return;
    }
    if (game.state !== 'playing') return;
    if (game.enemies.length) wrapEnemyPrototype(game.enemies[0]);
    steer();
    const takeOffBody = bossBody();
    petalWatch.tick(dt, takeOffBody ? Math.hypot(takeOffBody.position.x - player.position.x, takeOffBody.position.z - player.position.z) : null);
    decide();
    if (player.form !== 'human') stats.birdSeconds += dt;
    if (player.form === 'bird') stats.airSeconds += dt;
    if (player.hp < lastHp) {
      stats.damageTaken += lastHp - player.hp;
      if (game.motherEgg) stats.damageAfterMother += lastHp - player.hp;
    }
    lastHp = player.hp;
    for (const enemy of game.enemies) if (enemy.type === 'crier' && !enemy.dead && !crierBorn.has(enemy)) crierBorn.set(enemy, game.elapsed);
    for (const [enemy, born] of crierBorn) {
      if (!enemy.dead) continue;
      stats.crierLifetimes.push(Math.round((game.elapsed - born) * 10) / 10);
      crierBorn.delete(enemy);
    }
    // A30/A64: root suckers: when each hatched and rooted, and the time spent inside a dry circle in human form.
    let insideDry = false;
    for (const enemy of game.enemies) {
      if (enemy.type !== 'rootsucker' || enemy.dead) continue;
      let info = rootInfo.get(enemy);
      if (!info) { info = { bornAt: Math.round(game.elapsed * 10) / 10, rootedAt: null, diedAt: null, radius: 0, killed: false }; rootInfo.set(enemy, info); stats.roots.list.push(info); }
      if (info.rootedAt === null && enemy.root?.rooted) info.rootedAt = Math.round(game.elapsed * 10) / 10;
      if (!insideDry && enemy.coversDryGround?.(player.position)) insideDry = true;
    }
    if (insideDry && player.form === 'human') stats.roots.insideSeconds += dt;
    // A31: split shells and their halves, when each hatched (died is filled in by the die() wrapper).
    for (const enemy of game.enemies) {
      if (enemy.type !== 'splitshell' || enemy.dead || shellInfo.has(enemy)) continue;
      const info = { bornAt: Math.round(game.elapsed * 10) / 10, diedAt: null, how: null };
      shellInfo.set(enemy, info);
      (enemy.splitHalf ? stats.shells.halves : stats.shells.list).push(info);
    }
    if (huntRoot()) stats.roots.huntSeconds += dt;
    // A32: flocks: when each hatched, first hunted and was wiped out, and whether the hunting birds can be seen.
    for (const f of game.swarmFlocks ?? []) {
      if (flockInfo.has(f)) continue;
      const info = { bornAt: Math.round(game.elapsed * 10) / 10, huntedAt: null, wipedAt: null, shot: 0, burst: 0, removed: 0 };
      flockInfo.set(f, info);
      stats.flocks.list.push(info);
    }
    let hunted = false;
    let seen = false;
    for (const [f, info] of flockInfo) {
      if (info.wipedAt !== null) continue;
      const alive = f.birds.filter(b => !b.dead);
      if (!alive.length) { info.wipedAt = Math.round(game.elapsed * 10) / 10; continue; }
      if (player.form !== 'bird') continue;
      for (const b of alive) {
        if (b.swarm.mode !== 'hunt') continue;
        hunted = true;
        info.huntedAt ??= Math.round(game.elapsed * 10) / 10;
        const at = b.position.clone();
        at.y = b.swarm.height;
        const depth = at.distanceTo(game.camera.position);
        at.project(game.camera);
        if (Math.abs(at.x) < 1 && Math.abs(at.y) < 1 && at.z < 1) seen = true;
        // One world unit at the bird's distance, as a share of the screen height (the camera looks almost straight down).
        stats.flocks.sizeSum += 1 / (2 * depth * Math.tan(game.camera.fov * Math.PI / 360));
        stats.flocks.sizeCount++;
      }
    }
    if (hunted) stats.flocks.huntSeconds += dt;
    if (seen) stats.flocks.onScreenSeconds += dt;
    // A33: the white lotus core, once open.
    const lotus = lotusOf();
    if (lotus?.state === 'open') {
      const coreD2 = (lotus.core.position.x - player.position.x) ** 2 + (lotus.core.position.z - player.position.z) ** 2;
      stats.lotus.openSeconds += dt;
      if (coreD2 < 36) stats.lotus.openNearSeconds += dt;
      if (lotus.attack === 'inhale') {
        stats.lotus.inhaleSeconds += dt;
        if (player.form === 'bird') stats.lotus.inhaleBirdSeconds += dt;
        if (coreD2 <= Config.boss.whiteLotusCore.inhaleBiteRadius ** 2) stats.lotus.biteZoneSeconds += dt;
      }
    }
    // A28: how close the bot plays. Seconds with an enemy within 4 / 8, and the nearest-enemy distance summed for an average.
    let nearest = Infinity;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      nearest = Math.min(nearest, Math.hypot(enemy.position.x - player.position.x, enemy.position.z - player.position.z));
    }
    if (nearest < 4) stats.proximity.close += dt;
    if (player.form === 'human' && nearest <= Config.player.autoRange) stats.inRange += dt;
    if (lastBurst && lastBurst.at === game.elapsed) {
      stats.refills.push({ at: game.elapsed, before: game.enemies.length, low: game.enemies.length });
    }
    const recovery = stats.refills.at(-1);
    if (recovery && recovery.seconds == null) {
      const age = game.elapsed - recovery.at;
      if (age < 1.2) recovery.low = Math.min(recovery.low, game.enemies.length);
      else if (recovery.low < recovery.before && game.enemies.length >= recovery.before) recovery.seconds = Number(age.toFixed(2));
    }
    if (nearest < 8) stats.proximity.near += dt;
    if (Number.isFinite(nearest)) { stats.proximity.distSum += nearest * dt; stats.proximity.distTime += dt; }
    stats.maxEggs = Math.max(stats.maxEggs, game.eggs.length);
    stats.maxEnemies = Math.max(stats.maxEnemies, game.enemies.length);
    // A60: seconds the field sat at (or over) the current phase's enemy cap.
    const enemyCapNow = game.nextStageBeat > 0 ? Config.map.stageBeats[game.nextStageBeat - 1].enemyCap : Config.map.initialEnemyCap;
    if (game.enemies.length >= Math.min(Config.map.enemyMax, enemyCapNow)) stats.hatches.capSeconds += dt;
    if (stats.motherSpawnedAt === null && game.motherEgg) {
      stats.motherSpawnedAt = game.elapsed;
      stats.bossDistance = Math.hypot(game.motherEgg.position.x - player.position.x, game.motherEgg.position.z - player.position.z);
      mark('motherSpawn');
    }
    // A22: how much of the pursuer's HP goes while its shell is open (laying) and while it is closed, and the distance.
    const pursuerBody = game.motherEgg?.pursuit ? game.motherEgg : null;
    if (pursuerBody) {
      const ps = stats.pursuerHits ??= { open: 0, closed: 0, openSeconds: 0, openNearSeconds: 0, lastHp: pursuerBody.hp };
      const lost = Math.max(0, ps.lastHp - pursuerBody.hp);
      const open = pursuerBody.pursuit.state === 'laying';
      if (open) ps.open += lost; else ps.closed += lost;
      ps.lastHp = pursuerBody.hp;
      if (open) {
        ps.openSeconds += dt;
        if ((pursuerBody.position.x - player.position.x) ** 2 + (pursuerBody.position.z - player.position.z) ** 2 < 36) ps.openNearSeconds += dt;
      }
    }
    if (player.diveState === 'dive' && lastDiveState !== 'dive') mark(player.diveTarget?.isMother ? 'motherDive' : 'dive');
    lastDiveState = player.diveState;
    // B6-6: moments with the boss in frame, for the highlight reel. The camera shows about 13 around the player.
    const bodies = (game.bossEggs ?? []).filter(body => !body.dead);
    if (bodies.length) {
      const near = Math.min(...bodies.map(body => Math.hypot(body.position.x - player.position.x, body.position.z - player.position.z)));
      if (near <= 6) stats.arrival ??= game.elapsed - stats.motherSpawnedAt;
      if (near < 13 && game.elapsed - lastBossNearMark > 5) { lastBossNearMark = game.elapsed; mark('bossNear', { distance: Math.round(near * 10) / 10 }); }
    }
    const fallen = (game.motherEgg?.swarm?.downs ?? 0) + (game.motherEgg?.lotus?.broken ?? 0);
    if (fallen > lastBossFallen) mark('bossDown');
    lastBossFallen = fallen;
    if (game.elapsed >= nextSample) {
      stats.samples.push({
        t: Math.round(game.elapsed), hp: Math.round(player.hp), mp: Math.round(player.mp), level: player.level,
        eggs: game.eggs.length, enemies: game.enemies.length, form: player.form,
        mother: game.motherEgg ? Math.round(Math.max(0, game.motherEgg.hp)) : null,
        // Distance to the boss, to see whether the bot is inside the egg shot's reach (A18).
        bossDist: game.motherEgg ? Math.round(Math.hypot(game.motherEgg.position.x - player.position.x, game.motherEgg.position.z - player.position.z) * 10) / 10 : null,
        kills: stats.kills, xp: Math.round(stats.xpGained), damage: Math.round(stats.damageTaken),
        pacing: game.pacingState?.phase ?? null
      });
      nextSample += 10;
    }
  }

  const step = 1 / 30;
  let lastFrameAt = performance.now();
  game.frame = function frame() {
    const now = performance.now();
    if (lastBurst) {
      if (this.elapsed - lastBurst.at <= 1.2) lastBurst.event.kills = stats.kills - lastBurst.kills;
      else lastBurst = null;
    }
    // Real-time mode for recording: one step per frame, sized to the actual frame time.
    const dt = realtime ? Math.min(0.05, (now - lastFrameAt) / 1000) : step;
    lastFrameAt = now;
    const random = Math.random;
    Math.random = simulationRandom;
    try {
      for (let i = 0; i < (realtime ? 1 : speed) && !this.outcome; i++) {
        tick(dt);
        this.update(dt);
      }
    } finally {
      Math.random = random;
    }
    if (this.outcome && !stats.outcomeMarked) {
      stats.outcomeMarked = true;
      if (this.outcome.victory) mark('motherKill');
    }
    this.render();
    stats.frames++;
    requestAnimationFrame(() => this.frame());
  };
  window.__botStats = stats;
}

export function summarize(game, stats) {
  const realSeconds = (performance.now() - stats.realStart) / 1000;
  return {
    victory: game.outcome?.victory ?? false,
    initial: stats.initial, refills: stats.refills, inRange: Math.round(stats.inRange),
    bossDistance: stats.bossDistance ?? null, arrival: stats.arrival ?? null,
    outcome: game.outcome?.body ?? null,
    endedAt: Math.round(game.elapsed * 10) / 10,
    diedAt: game.player.dead ? Math.round(game.elapsed * 10) / 10 : null,
    motherSpawnedAt: stats.motherSpawnedAt,
    motherKilledAt: game.outcome?.victory ? Math.round(game.elapsed * 10) / 10 : null,
    finalLevel: game.player.level,
    damageTaken: Math.round(stats.damageTaken),
    damageAfterMother: Math.round(stats.damageAfterMother),
    shockwaves: stats.shockwaves,
    eggKills: stats.eggKills,
    startStats: stats.startStats,
    events: stats.events,
    voices: (() => {
      const counts = {};
      for (const entry of stats.voiceLog ?? []) counts[entry.event] = (counts[entry.event] ?? 0) + 1;
      return { counts, log: stats.voiceLog ?? [] };
    })(),
    mimicStuns: game.mimicStuns ?? 0,
    mimic: stats.mimic.seen || stats.mimic.shot ? { ...stats.mimic } : null,
    thirst: game.thirstStats ? { ...game.thirstStats, healed: Math.round(game.thirstStats.healed), reach: stats.thirstReach ?? [] } : null,
    pursuer: game.pursuerStats?.lays ? {
      ...game.pursuerStats,
      ...(stats.pursuerHits ? {
        hpLostOpen: Math.round(stats.pursuerHits.open), hpLostClosed: Math.round(stats.pursuerHits.closed),
        openSeconds: Math.round(stats.pursuerHits.openSeconds), openNearSeconds: Math.round(stats.pursuerHits.openNearSeconds)
      } : {})
    } : null,
    vine: game.vineStats?.windups ? { ...game.vineStats } : null,
    footprints: game.footprintStats?.spawned ? { ...game.footprintStats } : null,
    hatches: stats.hatches ? { ...stats.hatches, capSeconds: Math.round(stats.hatches.capSeconds) } : null,
    criers: game.crierStats?.spawned ? { ...game.crierStats, lifetimes: stats.crierLifetimes ?? [] } : null,
    hands: game.handStats?.spawned ? { ...game.handStats, heldSeconds: Math.round(game.handStats.heldSeconds * 10) / 10 } : null,
    splitshells: game.splitshellStats?.spawned ? (() => {
      // A31: how the whole shells died, how long the halves lived (still alive at the end counts to the end), and the
      // damage from whole shells and from halves.
      const end = game.elapsed;
      const life = (list) => list.map(i => Math.round(((i.diedAt ?? end) - i.bornAt) * 10) / 10);
      const count = (how) => stats.shells.list.filter(i => i.how === how).length;
      return {
        ...game.splitshellStats,
        shot: count('shot'), burst: count('burst'), aliveAtEnd: stats.shells.list.filter(i => i.diedAt === null).length,
        wholeLifetimes: life(stats.shells.list),
        halfLifetimes: life(stats.shells.halves),
        halvesAliveAtEnd: stats.shells.halves.filter(i => i.diedAt === null).length,
        damageWhole: Math.round(stats.damageBySource.splitshell ?? 0),
        damageHalf: Math.round(stats.damageBySource.splitshellHalf ?? 0),
        heldSeconds: Math.round(stats.shells.heldSeconds * 10) / 10, heldFired: stats.shells.heldFired, timeoutFired: stats.shells.timeoutFired
      };
    })() : null,
    swarmbirds: game.swarmbirdStats?.flocks ? {
      ...game.swarmbirdStats, damage: Math.round(game.swarmbirdStats.damage),
      shot: stats.flocks.list.reduce((sum, i) => sum + i.shot, 0),
      huntSeconds: Math.round(stats.flocks.huntSeconds * 10) / 10, onScreenSeconds: Math.round(stats.flocks.onScreenSeconds * 10) / 10,
      unitOnScreen: stats.flocks.sizeCount ? Math.round(stats.flocks.sizeSum / stats.flocks.sizeCount * 1000) / 1000 : null,
      heldSeconds: Math.round(stats.flocks.heldSeconds * 10) / 10, landings: stats.flocks.landings,
      // Seconds from hatching to the last bird's death (still alive at the end counts to the end).
      lifetimes: stats.flocks.list.map(i => Math.round((i.wipedAt ?? game.elapsed) - i.bornAt)),
      aliveAtEnd: stats.flocks.list.filter(i => i.wipedAt === null).length,
      list: stats.flocks.list
    } : null,
    rootsuckers: game.rootsuckerStats?.spawned ? {
      ...game.rootsuckerStats, drySeconds: Math.round(game.rootsuckerStats.drySeconds * 10) / 10, dryMpLost: Math.round(game.rootsuckerStats.dryMpLost),
      insideSeconds: Math.round(stats.roots.insideSeconds * 10) / 10, huntSeconds: Math.round(stats.roots.huntSeconds * 10) / 10,
      // Seconds from rooting to death for the roots that died (killed or not), and the radius their circle had reached.
      lifetimes: stats.roots.list.filter(r => r.rootedAt !== null && r.diedAt !== null).map(r => Math.round((r.diedAt - r.rootedAt) * 10) / 10),
      deathRadii: stats.roots.list.filter(r => r.diedAt !== null).map(r => r.radius),
      list: stats.roots.list
    } : null,
    synergies: game.synergyStats?.activated.length ? { ...game.synergyStats } : null,
    lotus: game.lotusStats ? {
      ...game.lotusStats, broken: stats.lotus.petals.length, petals: stats.lotus.petals, landings: stats.lotus.landings,
      ...Object.fromEntries(['inhaleSeconds', 'inhaleBirdSeconds', 'biteZoneSeconds', 'openSeconds', 'openNearSeconds']
        .map(key => [key, Math.round(stats.lotus[key] * 10) / 10])),
      watch: stats.petalWatch.summary(),
      inhaleDamage: Math.round(stats.damageBySource.lotusInhale ?? 0), shockwaveDamage: Math.round(stats.damageBySource.motherShockwave ?? 0)
    } : null,
    swarm: game.motherEgg?.swarm ? (() => {
      const swarm = game.motherEgg.swarm;
      const round = (t) => Math.round(t * 10) / 10;
      return { downs: swarm.downs, revives: swarm.revives, downTimes: swarm.downTimes?.map(round) ?? [],
        reviveTimes: swarm.reviveTimes?.map(round) ?? [], finishAt: swarm.finishAt == null ? null : round(swarm.finishAt),
        hpLeft: swarm.members.map((egg) => egg.dead ? 0 : Math.round(egg.hp)) };
    })() : null,
    tide: game.tideStats?.warnings ? { ...game.tideStats } : null,
    floodgate: game.floodgateStats?.streams || game.floodgateStats?.bites ? { ...game.floodgateStats } : null,
    proximity: {
      closeSeconds: Math.round(stats.proximity.close), nearSeconds: Math.round(stats.proximity.near),
      averageNearest: stats.proximity.distTime ? Math.round(stats.proximity.distSum / stats.proximity.distTime * 10) / 10 : null
    },
    maxEggs: stats.maxEggs,
    maxEnemies: stats.maxEnemies,
    birdSeconds: Math.round(stats.birdSeconds),
    airSeconds: Math.round(stats.airSeconds),
    transforms: stats.transforms,
    bursts: stats.bursts,
    upgrades: stats.upgrades,
    kills: stats.kills,
    killsByType: stats.killsByType,
    xpGained: Math.round(stats.xpGained),
    damageBySource: Object.fromEntries(Object.entries(stats.damageBySource).map(([key, value]) => [key, Math.round(value)])),
    damageLog: stats.damageLog,
    realSeconds: Math.round(realSeconds),
    renderFps: Math.round(stats.frames / realSeconds * 10) / 10,
    samples: stats.samples
  };
}

export const botOptions = { speed, dodge, shake, mimicAware, startAt, bossRange, chase, thirstDeny, fly, pursuerTiming, pursuerFar, pursuerNear, pursuerRush, crierHunt, crierSeek, crierTakeOff, style, styleFlee, styleEngage, styleEggSeek, rootHunt, rootSeek, rootRange, shellBurst, shellBurstRange, shellBurstHold, flock, flockSeek, flockWait, inhale, petalOrder, bossPick };

if (import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) await main();
async function main() {
await mkdir('tmp/bot', { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.BOT_TEST_BROWSER || 'msedge' });
const results = [];
try {
  for (let run = 0; run < runs; run++) {
    const viewport = { width: 1280, height: 800 };
    const context = await browser.newContext({
      viewport, reducedMotion: 'reduce', ...(recordDir ? { recordVideo: { dir: recordDir, size: viewport } } : {})
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    if (carrySpec) {
      await page.addInitScript(value => {
        try { localStorage.setItem('searchSurvive.carryOver', value); } catch { /* ignore */ }
      }, JSON.stringify({ characterId, entries: carryEntries }));
    }
    if (recordDir) await page.addInitScript(logAudio);
    await page.route('**/src/main.js*', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: botSource(await response.text(), seedBase + run) });
    });
    // 2026-11-30: the scene BGM set made the first load slower, and the default 30 s sometimes ran out mid-batch.
    await page.goto(baseURL, { timeout: 120000 });
    await page.locator('#titleStartButton').click();
    await page.locator('[data-action="skip"]').click();
    if (stageId !== 1) {
      await page.keyboard.press('F2');
      await page.locator(`[data-stage-id="${stageId}"]`).click();
    }
    await page.locator(`[data-character="${characterId}"]`).click();
    await page.locator('#characterConfirm').click();
    await page.locator('[data-action="skip"]').click();
    if (await page.locator('#forecastStart').isVisible()) await page.locator('#forecastStart').click(); // 朝の孵化予報（Config.forecast.enabled）
    await page.waitForFunction(() => window.__botTest.game?.state === 'playing', null, { timeout: 60000 });
    await page.evaluate(installBot, { speed, seed: seedBase + run, dodge, shake, mimicAware, realtime: Boolean(recordDir), startAt, bossRange, chase, thirstDeny, fly, pursuerTiming, pursuerFar, pursuerNear, pursuerRush, crierHunt, crierSeek, crierTakeOff, style, styleFlee, styleEngage, styleEggSeek, rootHunt, rootSeek, rootRange, shellBurst, shellBurstRange, shellBurstHold, flock, flockSeek, flockWait, inhale, petalOrder, bossPick });
    const flashes = recordDir ? [await page.evaluate(flashScreen)] : [];
    await page.waitForFunction(() => Boolean(window.__botTest.game.outcome), null, { timeout: 15 * 60 * 1000, polling: 1000 });
    const result = await page.evaluate(summarize.toString().replace(/^function summarize/, '(function') + ')(window.__botTest.game, window.__botStats)');
    result.run = run + 1;
    result.seed = seedBase + run;
    result.errors = errors;
    result.carry = carrySpec || null;
    results.push(result);
    console.log(`run ${run + 1}: ${result.victory ? 'WIN' : 'LOSE'} at ${result.endedAt}s, level ${result.finalLevel}, damage ${result.damageTaken}, shockwave hit/dodged ${result.shockwaves.reached - result.shockwaves.dodged}/${result.shockwaves.dodged}, mimic stuns ${result.mimicStuns}${result.mimic ? ` (seen ${result.mimic.seen} aborts ${result.mimic.diveAborts} shot ${result.mimic.shot})` : ''}, ${result.thirst?.drains ? `thirst drains ${result.thirst.drains} eaten/denied ${result.thirst.eggsConsumed}/${result.thirst.eggsDenied} healed ${result.thirst.healed}, ` : ""}${result.tide ? `tides ${result.tide.strikes} dodged ${result.tide.dodged} cancelled ${result.tide.cancelled}, ` : ''}${result.pursuer ? `pursuer lays ${result.pursuer.lays} eggs ${result.pursuer.eggs} hpLost open/closed ${result.pursuer.hpLostOpen}/${result.pursuer.hpLostClosed} openNear ${result.pursuer.openNearSeconds}/${result.pursuer.openSeconds}s, ` : ''}${result.footprints ? `footprints ${result.footprints.spawned} lost ${result.footprints.lost} hits ${result.footprints.hits}, ` : ''}${result.criers ? `criers ${result.criers.spawned} cries ${result.criers.cries} hurried ${result.criers.eggsHurried} diveKills ${result.criers.diveKills} lifetimes ${result.criers.lifetimes.join('/')}, ` : ''}${result.hands ? `hands ${result.hands.spawned} grabs ${result.hands.grabs}/${result.hands.windups} shaken ${result.hands.shaken} timeouts ${result.hands.timeouts} held ${result.hands.heldSeconds}s, ` : ''}${result.vine ? `vine windups/binds ${result.vine.windups}/${result.vine.binds} mash/cut/timeout ${result.vine.mashEscapes}/${result.vine.cuts}/${result.vine.timeouts}, ` : ''}near<4/<8 ${result.proximity.closeSeconds}/${result.proximity.nearSeconds}s avgNearest ${result.proximity.averageNearest}, ${result.splitshells ? `shells ${result.splitshells.spawned} shot/burst ${result.splitshells.shot}/${result.splitshells.burst} halves ${result.splitshells.halves} halfLife ${result.splitshells.halfLifetimes.join('/')} dmg whole/half ${result.splitshells.damageWhole}/${result.splitshells.damageHalf}${shellBurst ? ` held ${result.splitshells.heldSeconds}s fired ${result.splitshells.heldFired}/${result.splitshells.timeoutFired}` : ''}, ` : ''}${result.rootsuckers ? `roots ${result.rootsuckers.spawned} dry ${result.rootsuckers.drySeconds}s inside ${result.rootsuckers.insideSeconds}s hunt ${result.rootsuckers.huntSeconds}s life ${result.rootsuckers.lifetimes.join('/')} r ${result.rootsuckers.deathRadii.join('/')}, ` : ''}${result.swarmbirds ? `flocks ${result.swarmbirds.flocks} dmg ${result.swarmbirds.damage} hits ${result.swarmbirds.hits} hunted ${result.swarmbirds.huntSeconds}s seen ${result.swarmbirds.onScreenSeconds}s unit ${result.swarmbirds.unitOnScreen} shot/burst ${result.swarmbirds.shot}/${result.swarmbirds.burstKills} life ${result.swarmbirds.lifetimes.join('/')} held ${result.swarmbirds.heldSeconds}s landings ${result.swarmbirds.landings}, ` : ''}${result.lotus ? `lotus open ${result.lotus.openedAt} petals ${result.lotus.petals.map(p => `${p.species}@${p.t}`).join('/')} inhales ${result.lotus.inhales} (${result.lotus.inhaleSeconds}s bird ${result.lotus.inhaleBirdSeconds}s zone ${result.lotus.biteZoneSeconds}s) bites ${result.lotus.bites} dmg inhale/wave ${result.lotus.inhaleDamage}/${result.lotus.shockwaveDamage} landings ${result.lotus.landings} afterBoss ${result.damageAfterMother}, ` : ''}air ${result.airSeconds}s, voices ${Object.entries(result.voices.counts).map(([k, v]) => `${k}:${v}`).join(' ')}, maxEggs ${result.maxEggs}, maxEnemies ${result.maxEnemies}, fps ${result.renderFps}, real ${result.realSeconds}s${errors.length ? `, errors ${errors.length}` : ''}`);
    if (run === 0) await page.screenshot({ path: 'tmp/bot/last-run.png' }).catch(() => {});
    let audio = [];
    if (recordDir) {
      await page.waitForTimeout(1500); // keep the last flash clear of the kill scene
      flashes.push(await page.evaluate(flashScreen));
      await page.waitForTimeout(400);
      audio = await page.evaluate(() => window.__audioLog);
    }
    const video = page.video();
    await context.close();
    if (video) {
      result.video = await video.path();
      await writeFile(result.video.replace(/\.webm$/, '.events.json'), JSON.stringify({ seed: result.seed, stageId, characterId, endedAt: result.endedAt, flashes, events: result.events, audio }, null, 2));
      console.log(`video ${result.video}`);
    }
  }
} finally {
  await browser.close();
}

const wins = results.filter(result => result.victory);
const average = (list, key) => list.length ? Math.round(list.reduce((sum, item) => sum + (item[key] ?? 0), 0) / list.length * 10) / 10 : null;
const report = {
  date: new Date().toISOString(), characterId, stageId, speed, runs, dodge, shake, mimicAware, bossRange, chase, thirstDeny, fly, pursuerTiming, crierHunt, style, rootHunt, rootRange, shellBurst, flock, inhale, petalOrder, bossPick, startAt, carry: carrySpec || null,
  winRate: wins.length / results.length,
  averageKillTime: average(wins, 'motherKilledAt'),
  averageDamage: average(results, 'damageTaken'),
  averageLevel: average(results, 'finalLevel'),
  deaths: results.filter(result => result.diedAt !== null).map(result => result.diedAt),
  results
};
const file = `tmp/bot/bot-${characterId}-stage${stageId}${style !== 'keep' ? `-${style}` : ''}${rootHunt ? `-root${rootRange}` : ''}${shellBurst ? '-shellburst' : ''}${flock !== 'ignore' ? `-flock_${flock}` : ''}${inhale !== 'ignore' ? `-inhale_${inhale}` : ''}${petalOrder.length ? `-petal_${petalOrder.join('_')}` : ''}${bossPick !== 'first' ? `-boss_${bossPick}` : ''}${carrySpec ? `-carry-${carrySpec.replace(/[^\w]+/g, '_')}` : ''}-${Date.now()}.json`;
await writeFile(file, JSON.stringify(report, null, 2));
console.log(`winRate ${report.winRate}, avgKill ${report.averageKillTime ?? "-"}s, avgDamage ${report.averageDamage}, avgLevel ${report.averageLevel}, deaths ${JSON.stringify(report.deaths)}`);
console.log(`saved ${file}`);
}
