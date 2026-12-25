import { Config } from './config.js';
import { getBossType } from './bosses.js';

const waterModels = new Set(['dragonflyEnemy', 'frogEnemy', 'larvaEnemy', 'tadpoleEnemy', 'aquaticEgg']);

// Chapters reload the page. Keep shared models and fallbacks, load each
// chapter's exclusive bodies on entry (before they can appear).
export function needsGameplayModel(key, stage, characterId) {
  if (waterModels.has(key)) return stage.terrain === 'water';
  if (key.endsWith('Body')) return getBossType(stage.boss).bodyKey === key;
  if (key.endsWith('Drone')) return key === characterId + 'Drone';
  if (key.startsWith('lotus')) return stage.boss === 'whiteLotusCore';
  if (key.endsWith('Tripo')) {
    const species = Config.enemy[key.slice(0, -5)];
    return stage.boss === 'whiteLotusCore' || stage.chapter >= (species?.fromChapter ?? 1);
  }
  return true;
}

export const GAMEPLAY_MODELS = {
  darkseedEgg: {
    url: new URL('../assets/eggs/darkseed.glb', import.meta.url).href,
    height: 1.45,
    centerXZ: true
  },
  motherEgg: {
    url: new URL('../assets/mother/motheregg_rtp.glb', import.meta.url).href,
    height: Config.visuals.motherEggModelHeight,
    centerXZ: true
  },
  drone: {
    url: new URL('../assets/drones/drone3dmodel.glb', import.meta.url).href,
    height: Config.visuals.droneModelHeight,
    centerXZ: true
  },
  tsukimiDrone: {
    url: new URL('../assets/drones/tsukimi_drone.glb', import.meta.url).href,
    height: Config.visuals.droneModelHeight,
    centerXZ: true
  },
  kiichigoDrone: {
    url: new URL('../assets/drones/kiichigo_drone.glb', import.meta.url).href,
    height: Config.visuals.droneModelHeight,
    centerXZ: true
  },
  xpCrystal: {
    url: new URL('../assets/xp/blue_crystal.glb', import.meta.url).href,
    height: 0.72,
    centerXZ: true
  },
  chaserEnemy: {
    url: new URL('../assets/enemies/ene_001_anim.glb', import.meta.url).href,
    height: 1.78,
    centerXZ: true,
    forceOpaque: true
  },
  shooterEnemy: {
    url: new URL('../assets/enemies/bombarding_001_anim.glb', import.meta.url).href,
    height: 1.6,
    centerXZ: true,
    forceOpaque: true
  },
  spawnerEnemy: {
    url: new URL('../assets/enemies/Spawning_001_anim.glb', import.meta.url).href,
    height: 1.62,
    centerXZ: true,
    forceOpaque: true
  },
  guardianEnemy: {
    url: new URL('../assets/enemies/defense_001_anim.glb', import.meta.url).href,
    height: 2.0,
    centerXZ: true,
    forceOpaque: true
  },
  // Tripo の新種とボス（Config.visuals.tripoEnemyModels）。骨とモーションは scripts/blender/build_tripo_enemies.py
  footprintTripo: tripoModel('footprint', 1.8),
  crierTripo: tripoModel('crier', 1.75),
  swarmbirdTripo: tripoModel('swarmbird', 0.75),
  splitshellTripo: tripoModel('splitshell', 1.7),
  handTripo: tripoModel('hand', 2.0),
  rootsuckerTripo: tripoModel('rootsucker', 1.9),
  lotusCoreTripo: tripoModel('lotus_core', 4.6),
  lotusPetalTripo: tripoModel('lotus_petal', 5.6),
  // 2026-10-26〜28 に Tripo で作った敵・水の生き物・ボスの体（docs/devlog/2026-10-26-enemy-3d.md ほか）。
  // 骨とモーションは scripts/blender/build_<名前>_animations.py。消すと元の体（射撃敵の色違い・円錐・母卵）に戻る
  sniperEnemy: tripoBody(new URL('../assets/enemies/ivory_dragonfly_anim.glb', import.meta.url).href, 2.05),
  dragonflyEnemy: tripoBody(new URL('../assets/enemies/bat_rat_anim.glb', import.meta.url).href, 1.7),
  frogEnemy: tripoBody(new URL('../assets/enemies/armored_beetle_anim.glb', import.meta.url).href, 2.0),
  tadpoleEnemy: tripoBody(new URL('../assets/enemies/tadpole_anim.glb', import.meta.url).href, 1.0),
  larvaEnemy: tripoBody(new URL('../assets/enemies/dragonfly_nymph_anim.glb', import.meta.url).href, 0.8),
  aquaticEgg: tripoBody(new URL('../assets/eggs/eye_eggs.glb', import.meta.url).href, 1.8),
  thirstMotherBody: tripoBody(new URL('../assets/mother/rose_cocoon_rtp.glb', import.meta.url).href, Config.visuals.motherEggModelHeight),
  pursuerBody: tripoBody(new URL('../assets/mother/bat_neck_beast_anim.glb', import.meta.url).href, 6.4),
  swarmMotherBody: tripoBody(new URL('../assets/mother/spider_lily_anim.glb', import.meta.url).href, 3.9),
  floodgateMotherBody: tripoBody(new URL('../assets/mother/jellyfish_stalk_anim.glb', import.meta.url).href, 4.4)
};

function tripoBody(url, height) {
  return {
    url,
    height,
    centerXZ: true,
    forceOpaque: true,
    tripo: true
  };
}

function tripoModel(name, height) {
  return {
    url: new URL(`../assets/enemies/tripo/${name}_anim.glb`, import.meta.url).href,
    height,
    centerXZ: true,
    forceOpaque: true,
    tripo: true
  };
}
