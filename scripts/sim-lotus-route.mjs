// 最終章の白蓮（E15）が「どの島に、どんな足場で出て、着くまでに何秒と MP がかかるか」を地形だけから計算する（A68、2026-12-25）。
// ブラウザやボットは使わない。敵・卵・弾・大波は入れていないので、出る秒数は「邪魔が無いときの一番短い時間」。
// 陸地と建物の表は src/main.js の文字列から読む（main.js はブラウザ用で import できないため）。読めなければ止まる。
// 陸の判定・核の置き場所（findLotusCenter）・建物の当たりは main.js の同じ名前の処理をここに写してある。main.js を変えたらこちらも合わせる。
// 使い方: node scripts/sim-lotus-route.mjs [--trials 2000] [--seed 1] [--spread 38] [--mp 0.7]
//   --spread: 白蓮が出る瞬間のプレイヤーを、中心からこの距離の円の中に均等に置く。 --mp: その時の MP の割合。
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Config } from '../src/config.js';
import { swarmPositions } from '../src/bosses.js';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const trials = arg('trials', 2000);
const seed = arg('seed', 1);
const playerSpread = arg('spread', 38);
const mpRatio = arg('mp', 0.7);
const TAU = Math.PI * 2;
const cfg = Config.boss.whiteLotusCore;
const P = Config.player;
const mapRadius = Config.map.radius;

let state = 0;
const reseed = (value) => { state = value >>> 0; };
function random() { // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// ---- 地形と建物
const mainSource = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
function readTable(name) {
  const found = mainSource.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\n\\]);`));
  if (!found) throw new Error(`src/main.js に ${name} が見つからない`);
  // モデルの URL はファイルの場所だけにする
  return new Function(`return ${found[1].replace(/new URL\('([^']+)', import\.meta\.url\)\.href/g, "'$1'")}`)();
}
const patches = readTable('WATER_STAGE_LAND_PATCHES');
const buildingTable = readTable('WATER_STAGE_BUILDINGS');
const backgroundObjects = readTable('BACKGROUND_OBJECTS');
const patchNames = ['中央', '西', '南東', '北東', '南西'];

function isLand(p, margin = 1) {
  return patches.some((patch) => {
    const dx = p.x - patch.x;
    const dz = p.z - patch.z;
    const cosine = Math.cos(patch.rotation);
    const sine = Math.sin(patch.rotation);
    const x = (dx * cosine + dz * sine) / (patch.radius * patch.scaleX * margin);
    const z = (-dx * sine + dz * cosine) / (patch.radius * patch.scaleZ * margin);
    return x * x + z * z <= 1;
  });
}
const isWater = (p) => !isLand(p, 0.96);

// GLB の箱の大きさ（各メッシュの min/max）だけを読む。registerBuildingObstacle と同じ半径を出すため。
function glbBox(relative, rotation) {
  const file = readFileSync(new URL(relative, new URL('../src/main.js', import.meta.url)));
  const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8'));
  const box = new THREE.Box3();
  const visit = (index, parent) => {
    const node = json.nodes[index];
    const local = new THREE.Matrix4();
    if (node.matrix) local.fromArray(node.matrix);
    else {
      local.compose(new THREE.Vector3(...(node.translation ?? [0, 0, 0])),
        new THREE.Quaternion(...(node.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(node.scale ?? [1, 1, 1])));
    }
    const world = parent.clone().multiply(local);
    for (const primitive of json.meshes?.[node.mesh]?.primitives ?? []) {
      const { min, max } = json.accessors[primitive.attributes.POSITION];
      box.union(new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max)).applyMatrix4(world));
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  const root = new THREE.Matrix4().makeRotationY(rotation);
  for (const index of json.scenes[json.scene ?? 0].nodes) visit(index, root);
  return box.getSize(new THREE.Vector3());
}
const buildings = buildingTable.filter((entry) => entry.height >= Config.map.buildingCollisionMinHeight).map((entry) => {
  const size = glbBox(backgroundObjects[entry.asset].url, entry.rotation);
  const wide = Math.max(size.x, size.z) * entry.height / size.y * Config.map.buildingCollisionRadiusScale;
  return { x: entry.x, z: entry.z, radius: Math.min(Config.map.buildingCollisionMaxRadius, Math.max(Config.map.buildingCollisionMinRadius, wide)) };
});
const hitsBuilding = (p, radius) => buildings.some((b) => Math.hypot(p.x - b.x, p.z - b.z) <= radius + b.radius);
const blocked = (p) => Math.hypot(p.x, p.z) > mapRadius - 3 || hitsBuilding(p, 2) || !isLand(p, 1);

function randomLandPoint(inset) {
  const area = (patch) => patch.radius ** 2 * patch.scaleX * patch.scaleZ;
  let selection = random() * patches.reduce((sum, patch) => sum + area(patch), 0);
  let patch = patches[0];
  for (const candidate of patches) {
    selection -= area(candidate);
    if (selection <= 0) { patch = candidate; break; }
  }
  const angle = random() * TAU;
  const distance = Math.sqrt(random()) * patch.radius * inset;
  const x = Math.cos(angle) * distance * patch.scaleX;
  const z = Math.sin(angle) * distance * patch.scaleZ;
  const cosine = Math.cos(patch.rotation);
  const sine = Math.sin(patch.rotation);
  return { x: patch.x + x * cosine - z * sine, z: patch.z + x * sine + z * cosine };
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---- 足場: 円の中の陸の割合
function landShare(center, radius) {
  let land = 0;
  let all = 0;
  for (let r = 0.5; r <= radius; r += 1) {
    const n = Math.max(6, Math.round(r * 2));
    for (let i = 0; i < n; i++) {
      const p = { x: center.x + Math.cos(i / n * TAU) * r, z: center.z + Math.sin(i / n * TAU) * r };
      if (Math.hypot(p.x, p.z) > mapRadius - 2) continue;
      all += r / n;
      if (!isWater(p)) land += r / n;
    }
  }
  return all ? land / all : 0;
}

// ---- 核の置き場所。current はゲームと同じ点数。ほかは比べるための案で、陸に立つ花弁の数を最優先にするのは同じ。
const rules = {
  '今（なるべく遠く）': (point, player) => dist(point, player) ** 2,
  '距離 38 に近く（昨日見送った案）': (point, player) => -Math.abs(dist(point, player) - 38),
  '足場が広い所（30 以上離す）': (point, player) => (dist(point, player) >= 30 ? 1000 : 0) + landShare(point, 20) * 100
};
function place(rule, player) {
  const rotation = random() * TAU;
  let best = null;
  let bestScore = -Infinity;
  for (let i = 0; i < 60; i++) {
    const point = randomLandPoint(0.7);
    if (blocked(point)) continue;
    let onLand = 0;
    for (let p = 0; p < cfg.petalCount; p++) {
      const angle = rotation + p / cfg.petalCount * TAU;
      if (!blocked({ x: point.x + Math.sin(angle) * cfg.petalSpread, z: point.z + Math.cos(angle) * cfg.petalSpread })) onLand++;
    }
    const score = onLand * 100000 + rule(point, player);
    if (score > bestScore) { best = { point, onLand }; bestScore = score; }
  }
  return { ...best, petals: swarmPositions(best.point, cfg.petalCount, cfg.petalSpread, rotation, blocked) };
}

// ---- 経路。目的地は、行きに一番近い花弁。急降下の射程（birdMotherDetectRange）に入ったら着いたとする。
const travel = {
  human: P.humanSpeed, bird: P.birdSpeed, birdMp: P.birdMpCost, maxMp: P.maxMp, reach: P.birdMotherDetectRange
};
function nearestLand(from, maxRadius = mapRadius) {
  if (!isWater(from)) return from;
  for (let r = 0.5; r <= maxRadius; r += 0.5) {
    for (let i = 0; i < 48; i++) {
      const p = { x: from.x + Math.cos(i / 48 * TAU) * r, z: from.z + Math.sin(i / 48 * TAU) * r };
      if (Math.hypot(p.x, p.z) < mapRadius - 2 && !isWater(p)) return p;
    }
  }
  return null;
}
// ボットが一番近い花弁の横（standoff）に着いたとき、「一覧の先頭の花弁」が離陸を決める距離（12）の外にあるか（A68、2026-12-31）。
// ボットの --bossPick first は先頭の花弁との距離で飛ぶかを決めるので、外なら花弁の横にいても花弁のためには飛ばない。
const standoff = 2.5;
const takeOffRange = 12;
function firstPetalTooFar(player, petals) {
  const target = petals.reduce((a, b) => dist(player, a) <= dist(player, b) ? a : b);
  const total = dist(player, target) || 1;
  const stop = { x: target.x + (player.x - target.x) / total * standoff, z: target.z + (player.z - target.z) / total * standoff };
  return dist(stop, petals[0]) >= takeOffRange;
}
function routes(player, petals) {
  const target = petals.reduce((a, b) => dist(player, a) <= dist(player, b) ? a : b);
  const straight = Math.max(0, dist(player, target) - travel.reach);
  // 歩きの終点（射程の端）が水なら、そこで変身しても鳥になれない
  const total = dist(player, target) || 1;
  const end = { x: player.x + (target.x - player.x) * straight / total, z: player.z + (target.z - player.z) * straight / total };
  const shore = nearestLand(player);
  const toShore = dist(player, shore);
  const flight = Math.max(0, dist(shore, target) - travel.reach);
  const startMp = travel.maxMp * mpRatio;
  const flyMp = flight / travel.bird * travel.birdMp;
  // MP が足りなければ、切れた所で人間に戻って残りを歩く
  const flown = Math.min(flight, startMp / travel.birdMp * travel.bird);
  return {
    walk: straight / travel.human, walkEndsInWater: isWater(end),
    fly: toShore / travel.human + flown / travel.bird + (flight - flown) / travel.human,
    mpLeft: Math.max(0, startMp - flyMp), outOfMp: flyMp > startMp, startsInWater: toShore > 0
  };
}

// 衝撃波: 予兆の間に、陸へ上がるか射程の外へ出るかのどちらもできない場所の割合（人間の速さ、反応 0.35 秒）
function trappedShare(core) {
  const range = Config.egg.motherShockwaveRange;
  const reachable = (cfg.shockwaveWarning - 0.35) * travel.human;
  let trapped = 0;
  let all = 0;
  for (let x = -range; x <= range; x += 1.5) {
    for (let z = -range; z <= range; z += 1.5) {
      const d = Math.hypot(x, z);
      const p = { x: core.x + x, z: core.z + z };
      if (d > range || Math.hypot(p.x, p.z) > mapRadius - 2) continue;
      all++;
      if (isWater(p) && range - d > reachable && !nearestLand(p, reachable)) trapped++;
    }
  }
  return trapped / all;
}

const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const share = (list) => `${Math.round(mean(list.map(Number)) * 100)}%`;
const percentile = (list, q) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * q))];
const spread = (list, digits = 1) => `${mean(list).toFixed(digits)}（${percentile(list, 0.1).toFixed(digits)}〜${percentile(list, 0.9).toFixed(digits)}）`;

console.log(`${trials} 回、seed ${seed}。プレイヤーは中心から ${playerSpread} の中、MP ${mpRatio * 100}%（ツキミ、強化なし）。かっこは下位 10%〜上位 10%`);
for (const [name, rule] of Object.entries(rules)) {
  reseed(seed);
  const rows = [];
  for (let i = 0; i < trials; i++) {
    const angle = random() * TAU;
    const r = Math.sqrt(random()) * playerSpread;
    const player = { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
    const spot = place(rule, player);
    let island = 0;
    patches.forEach((patch, index) => { if (dist(patch, spot.point) < dist(patches[island], spot.point)) island = index; });
    const detail = i < 300; // 広さを測るのは重いので、はじめの 300 回だけ
    rows.push({
      island, distance: dist(player, spot.point), onLand: spot.onLand, ...routes(player, spot.petals), firstTooFar: firstPetalTooFar(player, spot.petals),
      land12: detail ? mean(spot.petals.map((petal) => landShare(petal, 12))) : null,
      land24: detail ? landShare(spot.point, Config.egg.motherShockwaveRange) : null,
      trapped: detail ? trappedShare(spot.point) : null
    });
  }
  const pick = (key) => rows.map((row) => row[key]).filter((value) => value !== null);
  console.log(`\n■ ${name}`);
  console.log(`  出る島: ${patches.map((_, i) => `${patchNames[i]} ${share(rows.map((row) => row.island === i))}`).join('・')}`);
  console.log(`  距離 ${spread(pick('distance'), 0)}、陸に立つ花弁 ${mean(pick('onLand')).toFixed(1)}/${cfg.petalCount} 枚`);
  console.log(`  花弁のまわり 12 の陸 ${share(pick('land12'))}、核のまわり 24（衝撃波の届く範囲）の陸 ${share(pick('land24'))}、衝撃波を避けられない場所 ${share(pick('trapped'))}`);
  console.log(`  歩き: ${spread(pick('walk'))} 秒、着いた所が水 ${share(pick('walkEndsInWater'))}`);
  console.log(`  陸から飛ぶ: ${spread(pick('fly'))} 秒、残り MP ${spread(pick('mpLeft'), 0)}、途中で MP 切れ ${share(pick('outOfMp'))}、出発が水の中 ${share(pick('startsInWater'))}`);
  console.log(`  花弁の横に着いたとき、先頭の花弁が離陸の距離 ${takeOffRange} の外: ${share(pick('firstTooFar'))}`);
}
