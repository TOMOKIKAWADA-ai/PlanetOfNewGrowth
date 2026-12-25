import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FINAL_CHAPTER, getStage, isFinalChapter, loadProgress, saveProgress, clearProgress, requestLaunch, takeLaunchRequest,
  startCarryOver, saveCarryOver, loadCarryOver
} from '../src/campaign.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: key => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key)
  };
}

test('stages reuse the two existing maps and end on the final chapter', () => {
  assert.equal(FINAL_CHAPTER, 6);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(id => getStage(id).terrain), ['grass', 'grass', 'water', 'grass', 'water', 'water']);
  assert.equal(getStage(99).chapter, 1);
  assert.ok(isFinalChapter(6) && !isFinalChapter(5));
  assert.equal(getStage(6).label, '最終章');
  for (let chapter = 2; chapter <= FINAL_CHAPTER; chapter++) {
    assert.ok(getStage(chapter).motherHpScale >= getStage(chapter - 1).motherHpScale);
  }
});

test('progress is saved, validated, and cleared', () => {
  const storage = memoryStorage();
  assert.equal(loadProgress(storage), null);
  saveProgress(3, 'akame', storage);
  assert.deepEqual(loadProgress(storage), { chapter: 3, characterId: 'akame' });
  saveProgress(9, 'akame', storage);
  assert.deepEqual(loadProgress(storage), { chapter: 3, characterId: 'akame' });
  storage.setItem('searchSurvive.campaign', '{broken');
  assert.equal(loadProgress(storage), null);
  saveProgress(2, 'kiichigo', storage);
  clearProgress(storage);
  assert.equal(loadProgress(storage), null);
});

test('a launch request is consumed once', () => {
  const storage = memoryStorage();
  requestLaunch(2, 'tsukimi', storage);
  assert.deepEqual(takeLaunchRequest(storage), { chapter: 2, characterId: 'tsukimi' });
  assert.equal(takeLaunchRequest(storage), null);
  requestLaunch(3, 'akame', storage, { retry: true });
  assert.deepEqual(takeLaunchRequest(storage), { chapter: 3, characterId: 'akame', retry: true });
  assert.equal(takeLaunchRequest(storage), null);
});

test('storage failures do not throw', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  assert.doesNotThrow(() => saveProgress(2, 'akame', broken));
  assert.equal(loadProgress(broken), null);
  assert.equal(takeLaunchRequest(broken), null);
});

const first = { upgradeId: 'damage', rewardId: 'pumpGuard' };
const second = { upgradeId: 'seeds', rewardId: 'shirayuriRecord' };
const both = [{ chapter: 1, ...first }, { chapter: 2, ...second }];

function legacySave() {
  const storage = memoryStorage();
  storage.setItem('searchSurvive.campaign', JSON.stringify({ chapter: 3, characterId: 'tsukimi' }));
  storage.setItem('searchSurvive.carryOver', JSON.stringify({ characterId: 'tsukimi', entries: { 1: first, 2: second } }));
  return storage;
}

for (const hero of ['tsukimi', 'akame']) {
  test(`starting and retrying a new game as ${hero} preserves the old save until victory`, () => {
    const storage = legacySave();
    const raw = storage.getItem('searchSurvive.carryOver');
    assert.deepEqual(startCarryOver(1, hero, storage), []);
    requestLaunch(1, hero, storage, { retry: true });
    const retry = takeLaunchRequest(storage);
    assert.equal(retry.retry, true);
    assert.deepEqual(startCarryOver(retry.chapter, retry.characterId, storage), []);
    assert.equal(storage.getItem('searchSurvive.carryOver'), raw);
    assert.deepEqual(loadProgress(storage), { chapter: 3, characterId: 'tsukimi' });
    assert.deepEqual(startCarryOver(3, 'tsukimi', storage), both);

    saveProgress(2, hero, storage, []);
    assert.deepEqual(loadProgress(storage), { chapter: 2, characterId: hero });
    assert.deepEqual(startCarryOver(2, hero, storage), []);
    saveCarryOver(1, hero, { rewardId: 'waterLine' }, storage);
    assert.deepEqual(startCarryOver(2, hero, storage), [{ chapter: 1, rewardId: 'waterLine' }]);
  });
}

test('continue, retry, replay and partial picks use only the current campaign', () => {
  const storage = memoryStorage();
  saveProgress(2, 'tsukimi', storage);
  saveCarryOver(1, 'tsukimi', { upgradeId: 'damage' }, storage);
  saveCarryOver(1, 'tsukimi', { rewardId: 'pumpGuard' }, storage);
  saveProgress(3, 'tsukimi', storage);
  saveCarryOver(2, 'tsukimi', second, storage);
  const raw = storage.getItem('searchSurvive.campaign');
  assert.deepEqual(startCarryOver(1, 'tsukimi', storage), []);
  assert.deepEqual(startCarryOver(3, 'akame', storage), []);
  assert.deepEqual(startCarryOver(3, 'tsukimi', storage), both);
  const replay = startCarryOver(2, 'tsukimi', storage);
  assert.deepEqual(replay, [both[0]]);
  assert.equal(storage.getItem('searchSurvive.campaign'), raw);
  saveProgress(3, 'tsukimi', storage, replay);
  saveCarryOver(2, 'tsukimi', { upgradeId: 'hp' }, storage);
  saveCarryOver(2, 'akame', second, storage);
  saveCarryOver(3, 'tsukimi', first, storage);
  assert.deepEqual(loadCarryOver('tsukimi', storage), { 1: first, 2: { upgradeId: 'hp' } });
});

test('legacy choices migrate on victory, final clear removes both formats', () => {
  const storage = legacySave();
  saveProgress(4, 'tsukimi', storage);
  storage.setItem('searchSurvive.carryOver', '{broken');
  assert.deepEqual(startCarryOver(4, 'tsukimi', storage), both);
  clearProgress(storage);
  assert.equal(loadProgress(storage), null);
  assert.equal(storage.getItem('searchSurvive.carryOver'), null);
  assert.deepEqual(loadCarryOver('tsukimi', storage), {});
});

test('invalid entries cannot inject unknown upgrades, future rewards or another soldier', () => {
  const storage = legacySave();
  storage.setItem('searchSurvive.carryOver', '{broken');
  assert.deepEqual(startCarryOver(3, 'tsukimi', storage), []);
  assert.equal(loadProgress(storage).chapter, 3);
  storage.setItem('searchSurvive.campaign', JSON.stringify({
    chapter: '3', characterId: 'tsukimi',
    entries: { 1: { upgradeId: 'constructor', rewardId: 'pumpGuard' }, 2: first, 3: second, foo: first }
  }));
  assert.deepEqual(startCarryOver(3, 'tsukimi', storage), [
    { chapter: 1, rewardId: 'pumpGuard' }, { chapter: 2, upgradeId: 'damage' }
  ]);
  storage.setItem('searchSurvive.campaign', JSON.stringify({ chapter: 3, characterId: 'tsukimi', entries: [] }));
  assert.deepEqual(startCarryOver(3, 'tsukimi', storage), []);
});

test('a failed replacement keeps both parts of the previous save', () => {
  const storage = legacySave();
  storage.setItem = () => { throw new Error('quota'); };
  assert.equal(saveProgress(2, 'tsukimi', storage, []), false);
  assert.deepEqual(loadProgress(storage), { chapter: 3, characterId: 'tsukimi' });
  assert.deepEqual(startCarryOver(3, 'tsukimi', storage), both);
});
