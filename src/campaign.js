// 章ごとの戦闘マップと、章をまたぐ進行の保存。
// ゲームは結果画面からページを再読み込みして作り直すため、次に始める章は sessionStorage で受け渡す。
import { UpgradePool, getChapterReward } from './config.js';

// 既存の草原・水没マップを使い回し、光の色と明るさで時間帯と場所を変える。
// damageTakenScale: その章だけプレイヤーが受けるダメージに掛ける倍率（省略で 1）。
// 2026-11-16 ユーザー「難易度は bot がクリアできるくらいまで」で、章ごとの motherHpScale と damageTakenScale を下げた（元の値は各行のコメント）。
// boss: src/bosses.js の種類。まだ作っていないボスの章は母卵の動きで戦う（予定は docs/enemy-boss-design.md）。
const DAYLIGHT = Object.freeze({ exposure: 1, sky: 0xcfe0ff, ground: 0x26342b, sun: 0xfff0cf, fill: 0xaec8ff });

export const STAGES = Object.freeze({
  1: Object.freeze({
    chapter: 1, label: '第1章', title: '守る順番', terrain: 'grass', worldColor: 0x15201d, fog: 0.012,
    motherHpScale: 1, boss: 'motherEgg', motherName: '母卵', light: DAYLIGHT
  }),
  2: Object.freeze({
    chapter: 2, label: '第2章', title: 'シラユリの記録', terrain: 'grass', worldColor: 0x2a1a12, fog: 0.016, // 元: motherHpScale 1.1
    motherHpScale: 1, boss: 'pursuer', motherName: '母卵',
    light: Object.freeze({ exposure: 0.8, sky: 0xffc89a, ground: 0x2b2016, sun: 0xffa866, fill: 0x8fa6d8 })
  }),
  3: Object.freeze({
    chapter: 3, label: '第3章', title: '水底に残るもの', terrain: 'water', worldColor: 0x173a43, fog: 0.017, // 元: motherHpScale 1.2、damageTakenScale なし
    motherHpScale: 1, damageTakenScale: 0.65, boss: 'floodgateMother', motherName: '母卵', light: DAYLIGHT
  }),
  4: Object.freeze({
    chapter: 4, label: '第4章', title: '根の誓い', terrain: 'grass', worldColor: 0x070d1a, fog: 0.02, // 元: motherHpScale 1.3
    motherHpScale: 1, boss: 'swarmMother', motherName: '母卵',
    light: Object.freeze({ exposure: 0.5, sky: 0x6f8fd0, ground: 0x0d1424, sun: 0x9fb8ff, fill: 0x5d79c4 })
  }),
  5: Object.freeze({
    chapter: 5, label: '第5章', title: '水を運ぶ足', terrain: 'water', worldColor: 0x3a2412, fog: 0.018, // 元: motherHpScale 1.45、damageTakenScale なし
    motherHpScale: 1, damageTakenScale: 0.65, boss: 'thirstMother', motherName: '母卵',
    light: Object.freeze({ exposure: 0.7, sky: 0xffc27a, ground: 0x3a2412, sun: 0xff9a48, fill: 0x9db2d8 })
  }),
  6: Object.freeze({
    chapter: 6, label: '最終章', title: '白蓮', terrain: 'water', worldColor: 0x2a0b12, fog: 0.022, // 元: damageTakenScale なし
    motherHpScale: 1.6, damageTakenScale: 0.5, boss: 'whiteLotusCore', motherName: '白蓮の核',
    light: Object.freeze({ exposure: 0.62, sky: 0xffc2c2, ground: 0x2a0b12, sun: 0xff8f7a, fill: 0xd9e4ff })
  })
});

export const FINAL_CHAPTER = Math.max(...Object.keys(STAGES).map(Number));

export function getStage(stageId) {
  return STAGES[stageId] ?? STAGES[1];
}

export function isFinalChapter(stageId) {
  return Number(stageId) === FINAL_CHAPTER;
}

const SOLDIERS = ['tsukimi', 'akame', 'kiichigo'];
const PROGRESS_KEY = 'searchSurvive.campaign';
const LEGACY_CARRY_KEY = 'searchSurvive.carryOver';
const LAUNCH_KEY = 'searchSurvive.launch';

function validEntry(value) {
  if (!value || !SOLDIERS.includes(value.characterId)) return null;
  if (!['number', 'string'].includes(typeof value.chapter)) return null;
  const chapter = Number(value.chapter);
  if (!STAGES[chapter]) return null;
  return { chapter, characterId: value.characterId };
}

function read(storage, key) {
  try {
    const raw = storage?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(storage, key, value) {
  try {
    if (!storage) return false;
    if (value) storage.setItem(key, JSON.stringify(value));
    else storage.removeItem(key);
    return true;
  } catch {
    // 保存できない環境でも、今回のプレイは続けられる。
    return false;
  }
}

const localStore = () => { try { return window.localStorage; } catch { return null; } };
const sessionStore = () => { try { return window.sessionStorage; } catch { return null; } };

// 「つづきから」で始める章。クリア済みの場合は null。
export function loadProgress(storage = localStore()) {
  return validEntry(read(storage, PROGRESS_KEY));
}

// 勝利時にだけ次の章と今回持ち込んだ強化をまとめて保存する。選択前の章に前の周回の報酬を残さない。
export function saveProgress(chapter, characterId, storage = localStore(), carried) {
  const progress = validEntry({ chapter, characterId });
  if (!progress) return false;
  const entries = {};
  for (const entry of carried ?? startCarryOver(chapter - 1, characterId, storage)) {
    if (entry.chapter < progress.chapter - 1) entries[entry.chapter] = cleanEntry(entry.chapter, entry);
  }
  return write(storage, PROGRESS_KEY, { ...progress, entries });
}

export function clearProgress(storage = localStore()) {
  if (write(storage, PROGRESS_KEY, null)) write(storage, LEGACY_CARRY_KEY, null);
}

// 再読み込み直後に、タイトルを飛ばして始める章。
// retry: true の起動は、倒れたあとのやり直し（出撃前の会話を飛ばす。A7）。
export function requestLaunch(chapter, characterId, storage = sessionStore(), { retry = false } = {}) {
  const entry = validEntry({ chapter, characterId });
  write(storage, LAUNCH_KEY, entry && retry ? { ...entry, retry: true } : entry);
}

export function takeLaunchRequest(storage = sessionStore()) {
  const raw = read(storage, LAUNCH_KEY);
  const launch = validEntry(raw);
  write(storage, LAUNCH_KEY, null);
  return launch && raw.retry === true ? { ...launch, retry: true } : launch;
}

function cleanEntry(chapter, entry) {
  const result = {};
  if (UpgradePool.some(item => item.id === entry?.upgradeId)) result.upgradeId = entry.upgradeId;
  if (getChapterReward(chapter, entry?.rewardId)) result.rewardId = entry.rewardId;
  return result;
}

// 旧形式は進行と強化が別キー。新形式では空の entries も確定済みなので旧データに戻らない。
function readEntries(storage, progress, characterId) {
  if (progress && validEntry(progress)?.characterId !== characterId) return {};
  const saved = progress && Object.hasOwn(progress, 'entries') ? progress : read(storage, LEGACY_CARRY_KEY);
  if (!saved || saved.characterId !== characterId || !saved.entries || typeof saved.entries !== 'object' || Array.isArray(saved.entries)) return {};
  const entries = {};
  for (let chapter = 1; chapter < (progress?.chapter ?? FINAL_CHAPTER); chapter++) {
    const entry = cleanEntry(chapter, saved.entries[chapter]);
    if (Object.keys(entry).length) entries[chapter] = entry;
  }
  return entries;
}

export function loadCarryOver(characterId, storage = localStore()) {
  return readEntries(storage, read(storage, PROGRESS_KEY), characterId);
}

// 出撃・再挑戦は読み取りだけ。やり直す章以降の選択は適用せず、勝つまで元の続きは残す。
export function startCarryOver(chapter, characterId, storage = localStore()) {
  if (!validEntry({ chapter, characterId })) return [];
  return Object.entries(loadCarryOver(characterId, storage))
    .filter(([key]) => Number(key) < chapter)
    .map(([key, entry]) => ({ chapter: Number(key), ...entry }));
}

// 結果画面では片方ずつ選べる。保存に失敗した場合も別の章・兵士の続きに混ぜない。
export function saveCarryOver(chapter, characterId, choice, storage = localStore()) {
  const saved = read(storage, PROGRESS_KEY);
  const progress = validEntry(saved);
  if (!progress || progress.characterId !== characterId || !STAGES[chapter] || chapter >= progress.chapter) return;
  const entries = readEntries(storage, saved, characterId);
  entries[chapter] = { ...entries[chapter], ...cleanEntry(chapter, choice) };
  write(storage, PROGRESS_KEY, { ...progress, entries });
}
