import test from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/config.js';
import { STAGES } from '../src/campaign.js';
import { Hud } from '../src/ui.js';

// A54: 衝撃波の警告は、衝撃波を出すボスの名前で出る（第1章は「母卵」のまま）
test('the shockwave warning names the chapter boss, and can go back to the mother egg', () => {
  const nameFor = (chapter) => Hud.prototype.bossWarningName.call({ game: { stage: STAGES[chapter] } });
  assert.equal(nameFor(1), '母卵');
  assert.equal(nameFor(4), '群れの母');
  assert.equal(nameFor(6), '白蓮の核');
  const saved = Config.boss.warningUsesBossName;
  try {
    Config.boss.warningUsesBossName = false;
    assert.equal(nameFor(4), '母卵');
  } finally {
    Config.boss.warningUsesBossName = saved;
  }
});

test('the swarm mother gives 15 seconds to drop the rest of the sisters (A55)', () => {
  assert.equal(Config.boss.swarmMother.reviveSeconds, 15);
});
