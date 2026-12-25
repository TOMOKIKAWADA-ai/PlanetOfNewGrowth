import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, PerspectiveCamera } from 'three';
import { STAGES } from '../src/campaign.js';
import { getBossType } from '../src/bosses.js';
import { Config } from '../src/config.js';
import { GAMEPLAY_MODELS, needsGameplayModel } from '../src/gameplay-models.js';
import { PLAYER_VISUALS } from '../src/player-models.js';
import { FlightMarkers } from '../src/flight-markers.js';

test('each chapter has its boss, species and terrain models, with no premature downloads', () => {
  const unlock = { footprint:2, swarmbird:2, splitshell:3, crier:4, hand:4, rootsucker:5 };
  for (const stage of Object.values(STAGES)) {
    const has = key => key in GAMEPLAY_MODELS && needsGameplayModel(key, stage, 'akame');
    for (const key of ['darkseedEgg', 'motherEgg', 'chaserEnemy', 'drone']) assert.ok(has(key));
    for (const key of ['frogEnemy','dragonflyEnemy','tadpoleEnemy','larvaEnemy','aquaticEgg']) {
      assert.equal(has(key), stage.terrain === 'water', key);
    }
    for (const [type, first] of Object.entries(unlock)) assert.equal(has(type+'Tripo'), stage.chapter >= first);
    const boss = getBossType(stage.boss);
    assert.ok(boss.guide);
    if (boss.bodyKey) assert.ok(has(boss.bodyKey));
    for (const key of Object.keys(GAMEPLAY_MODELS).filter(k => k.endsWith('Body'))) {
      assert.equal(has(key), key === boss.bodyKey);
    }
    for (const key of ['lotusCoreTripo','lotusPetalTripo']) assert.equal(has(key), stage.chapter === 6);
  }
  assert.ok(getBossType('floodgateMother').guide.includes(Config.boss.floodgateMother.bitesToSurface+'回'));
  assert.ok(getBossType('whiteLotusCore').guide.includes(Config.boss.whiteLotusCore.openAfterPetals+'枚'));
  assert.ok(getBossType('swarmMother').guide.includes(Config.boss.swarmMother.reviveSeconds+'秒'));
});

test('the selected character keeps their drone and transformation models', () => {
  for (const hero of ['tsukimi','akame','kiichigo']) {
    const profile = PLAYER_VISUALS[hero+'Glb'];
    assert.ok(profile.url && profile.birdUrl);
    for (const key of ['kiichigoDrone','tsukimiDrone']) {
      assert.equal(needsGameplayModel(key, STAGES[1], hero), key === profile.droneModel);
    }
  }
});

test('flight marks distinguish a hunting flock and blocked egg, then clear on landing or pause', () => {
  const drawn = [];
  const markers = Object.assign(Object.create(FlightMarkers.prototype), {
    layer:{}, point:new Vector3(),
    ctx:{clearRect(){drawn.length=0},strokeText(){},fillText(glyph){drawn.push(glyph)}}
  });
  const position = new Vector3(0,0,-5);
  const game = {state:'playing',player:{form:'bird'},camera:new PerspectiveCamera(),
    canvas:{clientWidth:800,clientHeight:360},
    eggs:[{position},{position,hatchBlocked:true}],
    enemies:[{position,type:'shooter'},{position,type:'swarmbird',swarm:{mode:'hunt'}},
      {position,type:'guardian',dead:true}]};
  markers.draw(game);
  assert.deepEqual(drawn,['▲','○','◷','▼']);
  game.player.form='human';
  markers.draw(game);
  assert.deepEqual(drawn,['◷']);
  game.eggs[1].hatchBlocked=false;
  markers.draw(game);
  assert.ok(markers.layer.hidden);
  game.state='paused';
  game.player.form='bird';
  markers.draw(game);
  assert.ok(markers.layer.hidden);
});
