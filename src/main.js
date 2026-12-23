import './styles.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { CameraRig } from './camera-rig.js';
import { getCharacterPortrait } from './character-portraits.js';
import { StoryPlayer } from './story.js';
import { battleTrackKey, MusicPlayer, storyTrackKey } from './music.js';
import { enemyCryKey } from './enemyCries.js';
import { buildForecast, ForecastCard } from './forecast.js';
import { PROLOGUE, createBriefing, createAftermath } from './story-data.js';
import {
  getStage, isFinalChapter, loadProgress, saveProgress, clearProgress, requestLaunch, takeLaunchRequest,
  startCarryOver, saveCarryOver
} from './campaign.js';
import { ChapterRewards, Config, getChapterReward, getUpgrade } from './config.js';
import { Egg, Enemy, ExperienceOrb, installPickupModel, Player, Projectile } from './entities.js';
import { InputState } from './input.js';
import { angleToXZ, clamp, horizontalDistanceSq, normalizeXZ, randomPointInCircle, randRange, TAU } from './math.js';
import {
  createTideState, floodgateStreamPoints, floodgateStreamPathLength, getBossName, getBossType, linkLotus, linkSwarm, lotusInhalePull, lotusTargetable, swarmPositions,
  tideClearOfShockwave, tideHitsPlayer, updateTide
} from './bosses.js';
import { pickCryHatchEggs } from './crier.js';
import { PlayerTrail, trailMarkLifetime } from './footprints.js';
import { ObjectPool } from './object-pool.js';
import { buildWaveTimes, pacingPhase } from './pacing.js';
import { createRefillLimiter, takeRefillToken, tickRefillLimiter } from './refillLimit.js';
import { canHatchRootsuckerAt } from './rootsuckerHatch.js';
import { activeSynergies } from './synergies.js';
import { createRunStats, recordEggBreak, recordKill } from './run-stats.js';
import { shardScale } from './reward-feedback.js';
import { SpatialGrid } from './spatial-grid.js';
import { TouchControls } from './touch-controls.js';
import { VineBindVisual, createVineEruption, updateVineEruption, vineAliveCap, vineStatsForChapter } from './vines.js';
import { getTutorialGuide, Hud, pickUpgradeChoices } from './ui.js';
import { MessagePriority } from './message-slot.js';
import { createLilyPadGeometry, createPebbleGeometry, layoutLilyCluster, waterShoreDecorEnabled } from './waterShoreDecor.js';
import {
  createWaterStageTerrainMaterial,
  createWaterSurfaceMaterial,
  createWaveNormalTexture,
  loadTiledTexture,
  waterStageShoreDistance
} from './water-stage.js';

const FLOOR_TEXTURE_URL = new URL('../assets/floor/flr_001.png', import.meta.url).href;
const WATER_STAGE_LAND_TEXTURE_URL = new URL('../assets/floor/flr_water_land_001.jpg', import.meta.url).href;
const WATER_STAGE_SHORE_TEXTURE_URL = new URL('../assets/floor/flr_water_shore_001.jpg', import.meta.url).href;
const WATER_STAGE_BED_TEXTURE_URL = new URL('../assets/floor/flr_water_bed_001.jpg', import.meta.url).href;
const WATER_STAGE_REEDS_TEXTURE_URL = new URL('../assets/floor/water_reeds_001.png', import.meta.url).href;
const PLAYER_PROJECTILE_FRAME_URLS = [
  new URL('../assets/projectiles/player-bullet/frame_0000.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0001.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0002.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0003.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0004.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0005.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0006.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0007.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0008.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0009.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0010.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0011.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0012.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0013.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0014.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0015.png', import.meta.url).href,
  new URL('../assets/projectiles/player-bullet/frame_0016.png', import.meta.url).href
];
const ENEMY_PROJECTILE_FRAME_URLS = [
  new URL('../assets/projectiles/enemy-bullet/frame_0000.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0001.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0002.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0003.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0004.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0005.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0006.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0007.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0008.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0009.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0010.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0011.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0012.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0013.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0014.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0015.png', import.meta.url).href,
  new URL('../assets/projectiles/enemy-bullet/frame_0016.png', import.meta.url).href
];
const BURST_EFFECT_FRAME_URLS = [
  new URL('../assets/effects/burst/frame_0000.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0001.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0002.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0003.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0004.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0005.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0006.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0007.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0008.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0009.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0010.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0011.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0012.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0013.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0014.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0015.png', import.meta.url).href,
  new URL('../assets/effects/burst/frame_0016.png', import.meta.url).href
];
const BURST_EFFECT_ASPECT = 904 / 512;
const PULSE_LIGHT_RING_TEXTURE_URL = new URL('../assets/effects/pulse-light-ring.png', import.meta.url).href;
const ENEMY_DISSOLVE_DUST_TEXTURE_URL = new URL('../assets/effects/enemy-dissolve-dust.png', import.meta.url).href;
const BURST_SUPER_PULSE_TEXTURE_URL = new URL('../assets/effects/burst-super-pulse.png', import.meta.url).href;
const MOTHER_SHOCKWAVE_TEXTURE_URL = new URL('../assets/effects/mother-shockwave.png', import.meta.url).href;
const TSUKIMI_BEAM_TEXTURE_URL = new URL('../assets/effects/tsukimi-sustained-beam.png', import.meta.url).href;
const KIICHIGO_SLASH_TEXTURE_URL = new URL('../assets/effects/kiichigo-alternating-slash.png', import.meta.url).href;
const PLAYER_BURST_COLOR = 0xffdf70;
const CRIER_RING_COLOR = 0xe7a6ff;
const HAND_RING_COLOR = 0xff6a3d;
const ROOTSUCKER_RING_COLOR = 0xf0c27a;
const SPLITSHELL_SHARD_COLOR = 0xfff0b8;
const BGM_URL = new URL('../assets/audio/bgm.mp3', import.meta.url).href;
// Scene tracks (2026-11-29, Magnific / Lyria 3 Pro). Config.audio.bgmSet = false or ?bgmSet=0 keeps BGM_URL alone.
const MUSIC_URLS = {
  title: new URL('../assets/audio/bgm/title.mp3', import.meta.url).href,
  story: new URL('../assets/audio/bgm/story.mp3', import.meta.url).href,
  battleLand: new URL('../assets/audio/bgm/battle-land.mp3', import.meta.url).href,
  battleWater: new URL('../assets/audio/bgm/battle-water.mp3', import.meta.url).href,
  boss: new URL('../assets/audio/bgm/boss.mp3', import.meta.url).href,
  ending: new URL('../assets/audio/bgm/ending.mp3', import.meta.url).href
};
// Sound effect files by name. Config.audio.normalizedSfx picks the loudness-matched copies in sfx-normalized/
// (made by scripts/assets/normalize-sfx.mjs, 2026-11-01); false = the original files as before.
const SFX_FILES = {
  birdFeed: 'bird_feed',
  burstFire: 'burst_fire',
  burstPre: 'burst_pre',
  burstSpread: 'burst_spread',
  buttonCancel: 'button_cancel',
  buttonConfirm: 'button_confirm',
  eggBreak: 'egg_break',
  enemyDie: 'enemy_die',
  levelUp: 'level_up',
  motherCharge: 'mother_charge',
  motherRelease: 'mother_release',
  motherImpact: 'mother_impact',
  tsukimiBurst: 'tsukimi_burst',
  kiichigoBurst: 'kiichigo_burst',
  playerHit: 'player_hit',
  playerShot: 'player_shot',
  projectileHit: 'projectile_hit',
  transformBird: 'transform_bird',
  transformHuman: 'transform_human',
  xpPickup: 'xp_pickup',
  itemPickup: 'item_pickup',
  thirstDrain: 'thirst_drain',
  crierCry: 'crier_cry',
  handGrab: 'hand_grab',
  rootDry: 'root_dry',
  fishBite: 'fish_bite',
  shellCrack: 'shell_crack',
  swarmRise: 'swarm_rise',
  eggHatch: 'egg_hatch',
  bossWarning: 'boss_warning',
  timeWarning: 'time_warning',
  swarmbirdAlert: 'swarmbird_alert',
  shellClank: 'shell_clank',
  menuCursor: 'menu_cursor',
  textAdvance: 'text_advance',
  // Enemy death cries by family (2026-11-29, Magnific / ElevenLabs). src/enemyCries.js maps enemy types to these.
  cryChaser: 'enemy_cry_chaser',
  cryShooter: 'enemy_cry_shooter',
  cryGuardian: 'enemy_cry_guardian',
  crySpawner: 'enemy_cry_spawner',
  crySniper: 'enemy_cry_sniper',
  cryFlyer: 'enemy_cry_flyer',
  cryFrog: 'enemy_cry_frog',
  cryWater: 'enemy_cry_water',
  cryPlant: 'enemy_cry_plant',
  cryGhost: 'enemy_cry_ghost'
};
const SFX_ORIGINAL_URLS = import.meta.glob('../assets/audio/sfx/*.wav', { eager: true, query: '?url', import: 'default' });
const SFX_NORMALIZED_URLS = import.meta.glob('../assets/audio/sfx-normalized/*.wav', { eager: true, query: '?url', import: 'default' });
const SFX_URLS = Object.fromEntries(Object.entries(SFX_FILES).map(([name, file]) => [
  name,
  (Config.audio.normalizedSfx && SFX_NORMALIZED_URLS[`../assets/audio/sfx-normalized/${file}.wav`]) || SFX_ORIGINAL_URLS[`../assets/audio/sfx/${file}.wav`]
]));
// ?enemyCries=0 turns the death cries off for one session without touching Config.
const ENEMY_CRIES_ON = Config.audio.enemyCries && new URLSearchParams(window.location.search).get('enemyCries') !== '0';
const VOICE_URLS = {
  tsukimi: {
    hit: [
      new URL('../assets/audio/voice/tsukimi/hit_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/tsukimi/hit_02.mp3', import.meta.url).href
    ],
    dying: [new URL('../assets/audio/voice/tsukimi/dying.mp3', import.meta.url).href],
    burst: [new URL('../assets/audio/voice/tsukimi/burst_01.mp3', import.meta.url).href],
    battleStart: [new URL('../assets/audio/voice/tsukimi/battle_start_01.mp3', import.meta.url).href],
    death: [new URL('../assets/audio/voice/tsukimi/death_01.mp3', import.meta.url).href],
    bound: [
      new URL('../assets/audio/voice/tsukimi/bound_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/tsukimi/bound_02.mp3', import.meta.url).href
    ],
    struggle: [
      new URL('../assets/audio/voice/tsukimi/struggle_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/tsukimi/struggle_02.mp3', import.meta.url).href
    ],
    escape: [new URL('../assets/audio/voice/tsukimi/escape_01.mp3', import.meta.url).href],
    bossAppear: [new URL('../assets/audio/voice/tsukimi/boss_appear_01.mp3', import.meta.url).href],
    levelUp: [new URL('../assets/audio/voice/tsukimi/level_up_01.mp3', import.meta.url).href],
    lastMinute: [new URL('../assets/audio/voice/tsukimi/last_minute_01.mp3', import.meta.url).href],
    bossDown: [new URL('../assets/audio/voice/tsukimi/boss_down_01.mp3', import.meta.url).href],
    lowHp: [new URL('../assets/audio/voice/tsukimi/low_hp_01.mp3', import.meta.url).href],
    burstReady: [new URL('../assets/audio/voice/tsukimi/burst_ready_01.mp3', import.meta.url).href],
    hurtStreak: [new URL('../assets/audio/voice/tsukimi/hurt_streak_01.mp3', import.meta.url).href],
    birdForm: [new URL('../assets/audio/voice/tsukimi/bird_form_01.mp3', import.meta.url).href]
  },
  akame: {
    hit: [
      new URL('../assets/audio/voice/akame/hit_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/akame/hit_02.mp3', import.meta.url).href
    ],
    dying: [new URL('../assets/audio/voice/akame/dying.mp3', import.meta.url).href],
    burst: [new URL('../assets/audio/voice/akame/burst_01.mp3', import.meta.url).href],
    battleStart: [new URL('../assets/audio/voice/akame/battle_start_01.mp3', import.meta.url).href],
    death: [new URL('../assets/audio/voice/akame/death_01.mp3', import.meta.url).href],
    bound: [
      new URL('../assets/audio/voice/akame/bound_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/akame/bound_02.mp3', import.meta.url).href
    ],
    struggle: [
      new URL('../assets/audio/voice/akame/struggle_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/akame/struggle_02.mp3', import.meta.url).href
    ],
    escape: [new URL('../assets/audio/voice/akame/escape_01.mp3', import.meta.url).href],
    bossAppear: [new URL('../assets/audio/voice/akame/boss_appear_01.mp3', import.meta.url).href],
    levelUp: [new URL('../assets/audio/voice/akame/level_up_01.mp3', import.meta.url).href],
    lastMinute: [new URL('../assets/audio/voice/akame/last_minute_01.mp3', import.meta.url).href],
    bossDown: [new URL('../assets/audio/voice/akame/boss_down_01.mp3', import.meta.url).href],
    lowHp: [new URL('../assets/audio/voice/akame/low_hp_01.mp3', import.meta.url).href],
    burstReady: [new URL('../assets/audio/voice/akame/burst_ready_01.mp3', import.meta.url).href],
    hurtStreak: [new URL('../assets/audio/voice/akame/hurt_streak_01.mp3', import.meta.url).href],
    birdForm: [new URL('../assets/audio/voice/akame/bird_form_01.mp3', import.meta.url).href]
  },
  kiichigo: {
    hit: [
      new URL('../assets/audio/voice/kiichigo/hit_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/kiichigo/hit_02.mp3', import.meta.url).href
    ],
    dying: [new URL('../assets/audio/voice/kiichigo/dying.mp3', import.meta.url).href],
    burst: [new URL('../assets/audio/voice/kiichigo/burst_01.mp3', import.meta.url).href],
    battleStart: [new URL('../assets/audio/voice/kiichigo/battle_start_01.mp3', import.meta.url).href],
    death: [new URL('../assets/audio/voice/kiichigo/death_01.mp3', import.meta.url).href],
    bound: [
      new URL('../assets/audio/voice/kiichigo/bound_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/kiichigo/bound_02.mp3', import.meta.url).href
    ],
    struggle: [
      new URL('../assets/audio/voice/kiichigo/struggle_01.mp3', import.meta.url).href,
      new URL('../assets/audio/voice/kiichigo/struggle_02.mp3', import.meta.url).href
    ],
    escape: [new URL('../assets/audio/voice/kiichigo/escape_01.mp3', import.meta.url).href],
    bossAppear: [new URL('../assets/audio/voice/kiichigo/boss_appear_01.mp3', import.meta.url).href],
    levelUp: [new URL('../assets/audio/voice/kiichigo/level_up_01.mp3', import.meta.url).href],
    lastMinute: [new URL('../assets/audio/voice/kiichigo/last_minute_01.mp3', import.meta.url).href],
    bossDown: [new URL('../assets/audio/voice/kiichigo/boss_down_01.mp3', import.meta.url).href],
    lowHp: [new URL('../assets/audio/voice/kiichigo/low_hp_01.mp3', import.meta.url).href],
    burstReady: [new URL('../assets/audio/voice/kiichigo/burst_ready_01.mp3', import.meta.url).href],
    hurtStreak: [new URL('../assets/audio/voice/kiichigo/hurt_streak_01.mp3', import.meta.url).href],
    birdForm: [new URL('../assets/audio/voice/kiichigo/bird_form_01.mp3', import.meta.url).href]
  }
};
const BGM_ACTIVE_STATES = new Set(['loading', 'tutorial', 'playing', 'levelup', 'dying']);
// Installed once per page: the geometries are shared module state, and a new game (next chapter) reuses them.
let pickupModelsInstalled = false;
// Pickup type -> GLB. Since 2026-11-19 these are hand-built in Blender (scripts/blender/build_pickups.py, no generated
// images or models). Config.pickups.models.enabled: false or ?pickupModels=0 keeps the old primitives.
const PICKUP_MODELS = {
  hp: new URL('../assets/pickups/pickup_hp.glb', import.meta.url).href,
  mp: new URL('../assets/pickups/pickup_mp.glb', import.meta.url).href,
  burst: new URL('../assets/pickups/pickup_burst.glb', import.meta.url).href,
  magnet: new URL('../assets/pickups/pickup_magnet.glb', import.meta.url).href,
  shield: new URL('../assets/pickups/pickup_shield.glb', import.meta.url).href,
  speed: new URL('../assets/pickups/pickup_speed.glb', import.meta.url).href
};
function pickupModelsEnabled() {
  const fromUrl = new URLSearchParams(window.location.search).get('pickupModels');
  if (fromUrl === '0') return false;
  if (fromUrl === '1') return true;
  return Config.pickups.models.enabled;
}
const GAMEPLAY_MODELS = {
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
const BACKGROUND_OBJECTS = [
  { url: new URL('../assets/background/obj_001_rtp.glb', import.meta.url).href, height: 3.0, count: 1, minRadius: 28 },
  { url: new URL('../assets/background/obj_002_rtp.glb', import.meta.url).href, height: 3.2, count: 1, minRadius: 30 },
  { url: new URL('../assets/background/obj_003_rtp.glb', import.meta.url).href, height: 3.2, count: 1, minRadius: 30 },
  { url: new URL('../assets/background/obj_004_rtp.glb', import.meta.url).href, height: 2.8, count: 1, minRadius: 26 },
  { url: new URL('../assets/background/obj_006_rtp.glb', import.meta.url).href, height: 1.15, count: 14, minRadius: 12 },
  { url: new URL('../assets/background/obj_007_rtp.glb', import.meta.url).href, height: 1.25, count: 16, minRadius: 12 },
  { url: new URL('../assets/background/obj_008_rtp.glb', import.meta.url).href, height: 2.2, count: 2, minRadius: 24 }
];
// 第1章の給水ポンプ（B1-7）。プレイヤーの出発点の北東、最初の画面の端に見える位置。PumpRotor（はずみ車）をゲーム側で回す。
const CHAPTER_PUMP = {
  url: new URL('../assets/background/chapter1_pump.glb', import.meta.url).href,
  x: 6.5, z: -5.5, rotation: -0.6, scale: 1.2, rotorSpeed: 5, glowPulseHz: 0.9
};
const WATER_STAGE_LAND_PATCHES = [
  { x: 0, z: 0, radius: 25, scaleX: 1.2, scaleZ: 0.8, rotation: 0.18, seed: 0.4 },
  { x: -36, z: -12, radius: 18, scaleX: 1.0, scaleZ: 0.72, rotation: -0.65, seed: 1.7 },
  { x: 31, z: 28, radius: 17, scaleX: 0.95, scaleZ: 0.75, rotation: 0.58, seed: 2.9 },
  { x: 34, z: -31, radius: 14, scaleX: 1.15, scaleZ: 0.75, rotation: -0.28, seed: 4.2 },
  { x: -25, z: 37, radius: 12, scaleX: 1.0, scaleZ: 0.8, rotation: 0.92, seed: 5.5 }
];
// asset indexes into BACKGROUND_OBJECTS; sink lowers a model into the flood water.
const WATER_STAGE_BUILDINGS = [
  { asset: 2, x: 12, z: -5, height: 3.2, rotation: 0.4 },
  { asset: 3, x: -18, z: 5, height: 3.2, rotation: 2.1 },
  { asset: 0, x: 22, z: 7, height: 3.4, rotation: -0.7 },
  { asset: 3, x: -39, z: -12, height: 3.0, rotation: 0.9 },
  { asset: 0, x: 31, z: 28, height: 3.2, rotation: 1.8 },
  { asset: 3, x: 36, z: -32, height: 3.0, rotation: -1.2 },
  { asset: 2, x: -25, z: 37, height: 2.8, rotation: 2.6 },
  { asset: 1, x: -21, z: -22, height: 3.0, rotation: 0.6, sink: 0.35 },
  { asset: 3, x: -11, z: 27, height: 4.6, rotation: 1.3, sink: 1.3 },
  { asset: 0, x: 13, z: -28, height: 4.4, rotation: 0.2, sink: 1.4 },
  { asset: 3, x: 53, z: 4, height: 5.0, rotation: -0.5, sink: 1.6 },
  { asset: 2, x: -51, z: 17, height: 3.6, rotation: 1.0, sink: 1.2 },
  { asset: 0, x: 7, z: 46, height: 4.2, rotation: 2.4, sink: 1.5 }
];
const WATER_STAGE_REED_CLUMPS = 26;
const WATER_STAGE_SHORE_ROCKS_URL = new URL('../assets/background/water_shore_rocks.glb', import.meta.url).href;
const WATER_STAGE_SHORE_ROCKS = 18;
const WATER_STAGE_ISLAND_ROCKS = 8;
const WATER_STAGE_GROUND_PATCHES = 8;
const WATER_STAGE_LILY_CLUSTERS = 14;
const WATER_STAGE_PEBBLES = 90;
const CHARACTER_OPTIONS = {
  tsukimi: { playerModel: 'tsukimiGlb' },
  akame: { playerModel: 'akameGlb' },
  kiichigo: { playerModel: 'kiichigoGlb' }
};
const CHAPTER_RESULTS = {
  1: 'ポンプは動いている。六人全員が避難所へ。\n東の温室は失われたが、ハスノ区の水は守られた。',
  2: 'シラユリ観測所の記録を回収した。\n卵は、白蓮保管庫から水路をさかのぼっていた。',
  3: '水門の母卵は沈んだ。\n白蓮保管庫の扉が開き、卵の出どころが明らかになった。',
  4: '避難所に、卵は一つも届かなかった。\n四つの区は、孵化の夜まで水を止めると決めた。',
  5: '旧貯水池の水を、歩いて持ち帰った。\nニレの葉が、もう一度開いた。',
  6: '白蓮は咲かなかった。\n一斉孵化の朝は来ず、三人は戸口の内側で眠った。'
};
// デバッグ機能（F2 の開発情報表示とステージ選択）は、開発サーバーか URL に ?debug があるときだけ使える。
const DEBUG_ENABLED = import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug');
const DEBUG_KEY = 'F2';
const appInput = new InputState(window);
if (DEBUG_ENABLED) {
  window.addEventListener('keydown', (event) => {
    if (event.code === DEBUG_KEY) event.preventDefault();
  }, true);
}
let activeGame = null;
let selectedStageId = 1;
let menuCursorButton = null;
let menuKeyAt = -Infinity;

// B2-1 (2026-11-24): a soft click when the menu cursor moves (gamepad, or Tab / arrow keys) and when the story turns
// a page. Config.audio.menuSfx (or newSfx) false = silent, as before.
function playMenuSfx(name, volume) {
  if (!Config.audio.newSfx || !Config.audio.menuSfx || !SFX_URLS[name]) return;
  const audio = new Audio(SFX_URLS[name]);
  audio.volume = Math.min(1, Config.audio.sfxVolume * volume);
  audio.play()?.catch?.(() => {});
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Tab' || event.code.startsWith('Arrow')) menuKeyAt = performance.now();
}, true);
document.addEventListener('focusin', (event) => {
  // Only focus moved by the player's keys: programmatic focus when a screen opens stays silent.
  if (event.target instanceof HTMLButtonElement && performance.now() - menuKeyAt < 150) playMenuSfx('menuCursor', 0.6);
});

function setMenuCursor(button) {
  if (menuCursorButton === button) return;
  menuCursorButton?.classList.remove('menu-cursor');
  menuCursorButton = button;
  menuCursorButton?.classList.add('menu-cursor');
}

function getMenuButtons(container) {
  return container
    ? [...container.querySelectorAll('button:not([disabled])')].filter(button => button.getClientRects().length && !button.closest('[inert]'))
    : [];
}

function moveMenuFocus(container, direction, linearFallback = false) {
  const buttons = getMenuButtons(container);
  if (buttons.length === 0) return;
  const current = buttons.includes(document.activeElement) ? document.activeElement : buttons[0];
  if (current !== document.activeElement) {
    current.focus();
    return;
  }

  const origin = current.getBoundingClientRect();
  const originX = origin.left + origin.width * 0.5;
  const originY = origin.top + origin.height * 0.5;
  const vertical = direction === 'up' || direction === 'down';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  let best = null;
  let bestScore = Infinity;
  for (const button of buttons) {
    if (button === current) continue;
    const rect = button.getBoundingClientRect();
    const dx = rect.left + rect.width * 0.5 - originX;
    const dy = rect.top + rect.height * 0.5 - originY;
    const primary = vertical ? dy : dx;
    if (primary * sign <= 0) continue;
    const cross = vertical ? dx : dy;
    const score = Math.abs(primary) + Math.abs(cross) * 2;
    if (score < bestScore) {
      best = button;
      bestScore = score;
    }
  }
  if (best) best.focus();
  else if (linearFallback && buttons.length > 1) {
    const currentIndex = buttons.indexOf(current);
    buttons[(currentIndex + sign + buttons.length) % buttons.length].focus();
  }
  if (document.activeElement !== current) playMenuSfx('menuCursor', 0.6);
}

function handleGamepadMenu(input, container, onCancel = null, linearFallback = false) {
  if (!container || !input.hasGamepad) {
    setMenuCursor(null);
    return;
  }
  for (const direction of ['up', 'down', 'left', 'right']) {
    if (input.menuDirectionPressed(direction)) {
      moveMenuFocus(container, direction, linearFallback);
      break;
    }
  }
  const buttons = getMenuButtons(container);
  const focused = buttons.includes(document.activeElement) ? document.activeElement : buttons[0];
  if (focused && focused !== document.activeElement) focused.focus();
  setMenuCursor(focused ?? null);
  if (input.actionPressed('confirm')) {
    const button = focused;
    input.consumeAction('confirm');
    button?.focus();
    button?.click();
    setMenuCursor(buttons.includes(document.activeElement) ? document.activeElement : null);
  } else if (input.actionPressed('cancel')) {
    input.consumeAction('cancel');
    onCancel?.();
  }
}

class Game {
  constructor(characterId = 'tsukimi', stageId = 1) {
    this.characterId = characterId;
    this.stage = getStage(stageId);
    this.stageId = this.stage.chapter;
    this.isWaterStage = this.stage.terrain === 'water';
    this.canvas = document.getElementById('game');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: Config.performance.antialias,
      powerPreference: 'high-performance'
    });
    const renderScale = window.matchMedia?.('(any-pointer: coarse)').matches
      ? Math.min(Config.performance.renderScale, 0.75)
      : Config.performance.renderScale;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, Config.performance.maxPixelRatio) * renderScale);
    this.renderer.shadowMap.enabled = Config.performance.enableShadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = Config.visuals.useToneMapping ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    this.renderer.toneMappingExposure = Config.visuals.renderExposure;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.stage.worldColor);
    this.scene.fog = new THREE.FogExp2(this.stage.worldColor, this.stage.fog);
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 600);
    this.assets = null;
    this.input = appInput;
    this.touchControls = new TouchControls(this.input, document.getElementById('touchControls'));
    this.clock = new THREE.Clock();
    this.hud = new Hud(this);
    this.state = 'loading';
    this.outcome = null;
    this.elapsed = 0;
    this.deathTimer = 0;
    this.deathElapsed = 0;
    this.deathWorldActive = false;
    this.deathBlackoutStarted = false;
    this.devVisible = false;
    this.hint = '';
    this.hintTimer = 0;
    this.shake = 0;
    this.hitStopTimer = 0;
    this.lastHitStopAt = -Infinity;
    this.damageEdgeTimer = 0;
    this.spawnPauseTimer = 0;
    this.eggSpawnPauseTimer = 0;
    this.enemySpawnPauseTimer = 0;
    this.eggOverCapSpawnBudget = 0;
    this.enemyOverCapSpawnBudget = 0;
    this.eggsDestroyed = 0;
    this.runStats = createRunStats();
    this.eggs = [];
    this.enemies = [];
    this.projectiles = [];
    this.xpOrbs = [];
    this.effects = [];
    this.backgroundObjects = [];
    this.buildingObstacles = [];
    this.modelTemplates = new Map();
    this.motherEgg = null;
    this.bossEggs = [];
    this.motherSpawned = false;
    this.mimicEggsActive = Config.egg.mimic.enabled && this.stageId >= Config.egg.mimic.fromChapter;
    this.mimicHintShown = false;
    this.mimicStuns = 0;
    // 縛り蔓は第1章から出る。章が進むほど数が増え、輪が速く閉じ、長くしばる（Config.enemy.vine.chapters）。
    this.vineConfig = vineStatsForChapter(this.stageId);
    this.vinesActive = Config.enemy.vine.enabled && this.stageId >= Config.enemy.vine.fromChapter;
    this.vineIntroduced = false;
    this.vineHintShown = false;
    this.vineBindVisual = null;
    this.vineVoice = null; // 再生中の縛り蔓の声（重ならないように、終わってから次を出す）
    this.vineStats = { spawned: 0, windups: 0, binds: 0, mashEscapes: 0, cuts: 0, timeouts: 0, mashes: 0 };
    this.thirstHintShown = false;
    this.thirstStats = { drains: 0, eggsConsumed: 0, eggsDenied: 0, healed: 0 };
    this.pursuerHintShown = false;
    this.pursuerStats = { lays: 0, eggs: 0, closedHits: 0, clanks: 0 };
    this.pursuerClosedHintShown = false;
    this.pursuerClankAt = -Infinity;
    // ?shellClank=0 で、追い手の閉じた殻の手応え（A50）を止めて前の灰色の火花だけに戻す
    const shellClankFromUrl = new URLSearchParams(window.location.search).get('shellClank');
    if (shellClankFromUrl !== null) Config.boss.pursuer.closedHitFeedback = shellClankFromUrl !== '0';
    // ?shellClankSfx=0 で、閉じた殻の音を専用の shell_clank（B2-1、2026-12-05）から前の仮の音に戻す
    const shellClankSfxFromUrl = new URLSearchParams(window.location.search).get('shellClankSfx');
    if (shellClankSfxFromUrl !== null) Config.boss.pursuer.dedicatedClankSfx = shellClankSfxFromUrl !== '0';
    this.floodgateHintShown = false;
    this.floodgateImmuneHintTimer = 0;
    this.floodgateStats = { bites: 0, surfaces: 0, streams: 0, tadpoles: 0 };
    this.tide = null;
    this.tideStats = { warnings: 0, strikes: 0, dodged: 0, cancelled: 0 };
    const footprintCfg = Config.enemy.footprint;
    this.footprintsActive = footprintCfg.enabled && this.stageId >= footprintCfg.fromChapter;
    this.playerTrail = this.footprintsActive ? new PlayerTrail(footprintCfg.trailSeconds, footprintCfg.trailSampleInterval) : null;
    this.footprintHintShown = false;
    this.footprintStats = { spawned: 0, lost: 0, hits: 0 };
    this.wasBurstReady = undefined;
    this.lastBurstReadyVoiceAt = undefined;
    this.recentHurtTimes = [];
    this.lastHurtStreakVoiceAt = undefined;
    // ?footprintSpread=0 で、足跡の遅れの散らばり（A23）を止めて比べられる
    const spreadFromUrl = new URLSearchParams(window.location.search).get('footprintSpread');
    if (spreadFromUrl !== null && Number.isFinite(Number(spreadFromUrl))) footprintCfg.delaySpread = Number(spreadFromUrl);
    // ?stunFocus=0 で、水門の母の気絶中に射撃が母を優先して狙うの（A24）を止めて比べられる
    // ?rootNear=18 で、吸水根がプレイヤーから 18 の中の卵からだけ孵る（A30、2026-12-20。既定は 0 でどこからでも）
    const rootNearFromUrl = new URLSearchParams(window.location.search).get('rootNear');
    if (rootNearFromUrl !== null && Number.isFinite(Number(rootNearFromUrl))) Config.enemy.rootsucker.hatchNearPlayer = Number(rootNearFromUrl);
    // ?shellHalfSpeed=1.8 で、割れ殻の半分の歩く速さを変えて比べられる（A31、2026-12-21。既定は 1）
    const shellHalfSpeedFromUrl = new URLSearchParams(window.location.search).get('shellHalfSpeed');
    if (shellHalfSpeedFromUrl !== null && Number(shellHalfSpeedFromUrl) > 0) Config.enemy.splitshell.halfSpeedScale = Number(shellHalfSpeedFromUrl);
    // ?birdHuntScale=1.625 で、襲っている間の群れ鳥の大きさ（A32、2026-12-23）を元に戻して比べられる
    const birdHuntScaleFromUrl = Number(new URLSearchParams(window.location.search).get('birdHuntScale'));
    if (birdHuntScaleFromUrl > 0) Config.enemy.swarmbird.huntScale = birdHuntScaleFromUrl;
    const stunFocusFromUrl = new URLSearchParams(window.location.search).get('stunFocus');
    if (stunFocusFromUrl !== null) Config.boss.floodgateMother.stunFocus = stunFocusFromUrl !== '0';
    // ?tadpoleLine=0 で、オタマジャクシの列の通り道の帯と白い引き波（A24 の続き、2026-12-06）を止めて比べられる
    const tadpoleLineFromUrl = new URLSearchParams(window.location.search).get('tadpoleLine');
    if (tadpoleLineFromUrl !== null) Config.boss.floodgateMother.streamTelegraph = tadpoleLineFromUrl !== '0';
    // ?stunCam=0 で、水門の母の気絶中にカメラを母へ寄せるの（A49）を止めて比べられる
    const stunCamFromUrl = new URLSearchParams(window.location.search).get('stunCam');
    if (stunCamFromUrl !== null) Config.camera.stunFocus.enabled = stunCamFromUrl !== '0';
    // ?thirstFirst=7&thirstInterval=12&thirstHeal=0.035 で、渇きの母の吸い込みの早さと回復（A47）を変えて比べられる
    const thirstCfg = Config.boss.thirstMother;
    for (const [key, prop] of [['thirstFirst', 'firstDelay'], ['thirstInterval', 'interval'], ['thirstHeal', 'healRatioPerEgg']]) {
      const value = Number(new URLSearchParams(window.location.search).get(key));
      if (value > 0) thirstCfg[prop] = value;
    }
    this.trailMarkTimer = 0;
    // ?trailMatch=0 で、足跡の道の印をいつも 3.4 秒で消す元の動き（A59 の前）に戻して比べられる
    const trailMatchFromUrl = new URLSearchParams(window.location.search).get('trailMatch');
    if (trailMatchFromUrl !== null) footprintCfg.trailMarkMatchDelay = trailMatchFromUrl !== '0';
    this.criersActive = Config.enemy.crier.enabled && this.stageId >= Config.enemy.crier.fromChapter;
    // ?crierChance=0.1&crierAdvance=3&crierMature=4 で、鳴きの出る割合と、1 回の鳴き声で卵を早める秒（A52）を変えて比べられる
    for (const [key, prop] of [['crierChance', 'chance'], ['crierAdvance', 'hatchAdvanceSeconds'], ['crierMature', 'maturityAdvanceSeconds']]) {
      const value = Number(new URLSearchParams(window.location.search).get(key));
      if (value > 0) Config.enemy.crier[prop] = value;
    }
    const crierHatchFromUrl = new URLSearchParams(window.location.search).get('crierHatch');
    if (crierHatchFromUrl !== null && Number(crierHatchFromUrl) >= 0) Config.enemy.crier.hatchCount = Number(crierHatchFromUrl);
    this.crierHintShown = false;
    this.crierStats = { spawned: 0, cries: 0, eggsHurried: 0, eggsHatched: 0, diveKills: 0 };
    this.handsActive = Config.enemy.hand.enabled && this.stageId >= Config.enemy.hand.fromChapter;
    this.handHintShown = false;
    this.handStats = { spawned: 0, windups: 0, misses: 0, grabs: 0, shaken: 0, timeouts: 0, freed: 0, heldSeconds: 0 };
    // ?motherHpScale=1.33 で、この章のボスの HP 倍率（src/campaign.js の motherHpScale）を変えて比べられる（A45）
    const motherHpScaleFromUrl = Number(new URLSearchParams(window.location.search).get('motherHpScale'));
    this.motherHpScale = motherHpScaleFromUrl > 0 ? motherHpScaleFromUrl : this.stage.motherHpScale;
    // ?swarmRevive=10&swarmReviveHp=0.6 で、群れの母の起き上がりまでの秒と HP の割合（A29）を変えて比べられる
    const swarmReviveFromUrl = Number(new URLSearchParams(window.location.search).get('swarmRevive'));
    if (swarmReviveFromUrl > 0) Config.boss.swarmMother.reviveSeconds = swarmReviveFromUrl;
    const swarmReviveHpFromUrl = Number(new URLSearchParams(window.location.search).get('swarmReviveHp'));
    if (swarmReviveHpFromUrl > 0) Config.boss.swarmMother.reviveHpRatio = swarmReviveHpFromUrl;
    // ?handKnock=1 で、手の押し返されにくさ（A27）を止めて元のノックバックで比べられる
    if (new URLSearchParams(window.location.search).get('handKnock') === '1') {
      Config.enemy.hand.approachKnockbackScale = 1;
      Config.enemy.hand.windupKnockbackScale = 1;
    }
    // ?handWindup=0.8 で、手の予兆の秒数（A53）を変えて比べられる
    const handWindupFromUrl = Number(new URLSearchParams(window.location.search).get('handWindup'));
    if (handWindupFromUrl > 0) Config.enemy.hand.windupSeconds = handWindupFromUrl;
    this.rootsuckersActive = Config.enemy.rootsucker.enabled && this.stageId >= Config.enemy.rootsucker.fromChapter;
    this.rootsuckerHintShown = false;
    this.dryGroundHintShown = false;
    this.rootsuckerStats = { spawned: 0, rooted: 0, drySeconds: 0, dryMpLost: 0 };
    this.splitshellsActive = Config.enemy.splitshell.enabled && this.stageId >= Config.enemy.splitshell.fromChapter;
    this.splitshellHintShown = false;
    this.splitHintShown = false;
    this.splitshellStats = { spawned: 0, splits: 0, halves: 0 };
    this.swarmbirdsActive = Config.enemy.swarmbird.enabled && this.stageId >= Config.enemy.swarmbird.fromChapter;
    this.swarmFlocks = [];
    this.swarmbirdHintShown = false;
    this.swarmbirdHuntHintShown = false;
    this.swarmbirdBurstHintShown = false;
    this.swarmbirdStats = { flocks: 0, birds: 0, hunts: 0, hits: 0, damage: 0, burstKills: 0 };
    this.lotusStats = null;
    this.lotusShadow = null;
    // Upgrade id -> times taken in this chapter, offered as a carry-over choice on clear.
    this.takenUpgrades = new Map();
    this.carryChoice = null;
    // A6: いま働いている相乗効果の id。
    this.synergies = new Set();
    this.synergyStats = { activated: [], divePulses: 0 };
    this.nextStageBeat = 0;
    this.nextRipple = 0;
    this.waveTimes = buildWaveTimes(Config.map.stageBeats, Config.pacing);
    this.pacingState = { phase: 'calm', hatchScale: 1 };
    // A61: 卵から孵る補充の速さの上限（2026-12-17 から既定で入る）。?refillLimit=0 で切る・1 で入れる、?refillRate=1.5&refillBurst=6 で数字を変えて比べられる
    const refillFromUrl = new URLSearchParams(window.location.search).get('refillLimit');
    if (refillFromUrl !== null) Config.map.refillLimit.enabled = refillFromUrl !== '0';
    for (const [key, prop] of [['refillRate', 'perSecond'], ['refillBurst', 'burst']]) {
      const value = Number(new URLSearchParams(window.location.search).get(key));
      if (value > 0) Config.map.refillLimit[prop] = value;
    }
    this.refillLimiter = createRefillLimiter(Config.map.refillLimit);
    this.refillStats = { blocked: 0 };
    this.enemyGrid = new SpatialGrid(5.5);
    this.scratchEnemies = [];
    this.scratchNeighbors = [];
    this.scratchEggs = [];
    this.scratchBuildings = [];
    this.audioContext = null;
    this.bgm = this.createBgm();
    this.sfx = this.createSfxPlayers();
    this.voices = this.createVoicePlayers();
    this.sfxLastPlayed = new Map();
    this.activeSfx = new Set();
    this.bgmPlayPending = false;
    this.bgmAwaitingGesture = false;
    this.bgmUnlockInstalled = false;
    this.bgmUnlockHandler = () => {
      this.bgmAwaitingGesture = false;
      this.removeBgmUnlockListeners();
      this.updateBgmState();
    };
    this.tmp = new THREE.Vector3();
    this.tmp2 = new THREE.Vector3();
    this.playerProjectileMaterial = new THREE.MeshStandardMaterial({
      color: 0xa9f4ff,
      emissive: 0x2c8ca8,
      emissiveIntensity: 0.9,
      roughness: 0.22
    });
    this.specialProjectileMaterial = new THREE.MeshStandardMaterial({
      color: 0xf9ff9b,
      emissive: 0xd5ff54,
      emissiveIntensity: 1.2,
      roughness: 0.18
    });
    this.enemyProjectileMaterial = new THREE.MeshStandardMaterial({
      color: 0xff70b6,
      emissive: 0x8f1e61,
      emissiveIntensity: 0.8,
      roughness: 0.24
    });
    this.playerProjectileTextures = this.loadProjectileTextures(PLAYER_PROJECTILE_FRAME_URLS);
    this.enemyProjectileTextures = this.loadProjectileTextures(ENEMY_PROJECTILE_FRAME_URLS);
    this.burstEffectTextures = this.loadProjectileTextures(BURST_EFFECT_FRAME_URLS);
    this.pulseEffectTexture = this.loadProjectileTextures([PULSE_LIGHT_RING_TEXTURE_URL])[0];
    this.enemyDissolveDustTexture = this.loadProjectileTextures([ENEMY_DISSOLVE_DUST_TEXTURE_URL])[0];
    this.burstSuperPulseTexture = this.loadProjectileTextures([BURST_SUPER_PULSE_TEXTURE_URL])[0];
    this.motherShockwaveTexture = this.loadProjectileTextures([MOTHER_SHOCKWAVE_TEXTURE_URL])[0];
    this.tsukimiBeamTexture = this.loadProjectileTextures([TSUKIMI_BEAM_TEXTURE_URL])[0];
    this.kiichigoSlashTexture = this.loadProjectileTextures([KIICHIGO_SLASH_TEXTURE_URL])[0];
    this.projectilePool = new ObjectPool(() => {
      const projectile = new Projectile(this, this.playerProjectileMaterial);
      this.scene.add(projectile.object);
      return projectile;
    });
    this.xpPool = new ObjectPool(() => {
      const orb = new ExperienceOrb(this);
      this.scene.add(orb.object);
      return orb;
    });
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.updateBgmState();
    this.start();
  }

  async start() {
    this.setupLighting();
    if (Config.visuals.useAssetModels) {
      const { AssetStore } = await import('./assets.js');
      this.assets = new AssetStore();
      this.hud.showMessage('Loading assets...', 999);
      await this.assets.loadAll((ratio) => {
        this.hud.showMessage(`Loading ${Math.floor(ratio * 100)}%`, 999);
      });
    }
    await this.loadGameplayModels();
    this.createEnvironment();
    this.player = new Player(this);
    this.scene.add(this.player.group);
    await this.player.loadVisuals();
    const carried = this.applyCarryOver();
    this.refreshSynergies();
    this.cameraRig = new CameraRig(this.camera, this.player);
    this.spawnInitialEggs();
    this.spawnInitialEnemies();
    this.state = 'playing';
    this.touchControls.setEnabled(true);
    this.clock.start();
    this.cameraRig.update(0, 0);
    const carriedLine = carried ? `\n引き継いだ強化 ${carried}` : '';
    this.hud.showMessage(`${this.stage.label} ${this.stage.title}\n増殖を抑え、${getBossName(this.stage)}を破壊せよ${carriedLine}`, 3, MessagePriority.important);
    if (Config.audio.battleVoices) this.playVoice('battleStart', { volume: 0.9 });
    this.updateBgmState();
    requestAnimationFrame(() => this.frame());
  }

  setupLighting() {
    this.setupEnvironmentLighting();
    const { light } = this.stage;
    this.renderer.toneMappingExposure = Config.visuals.renderExposure * light.exposure;
    const ambient = new THREE.HemisphereLight(light.sky, light.ground, Config.visuals.ambientLightIntensity);
    this.scene.add(ambient);
    const sun = new THREE.DirectionalLight(light.sun, Config.visuals.sunLightIntensity);
    sun.position.set(-28, 34, 24);
    this.sunDirection = sun.position.clone().normalize();
    sun.castShadow = Config.performance.enableShadows;
    if (Config.performance.enableShadows) {
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 120;
      sun.shadow.camera.left = -80;
      sun.shadow.camera.right = 80;
      sun.shadow.camera.top = 80;
      sun.shadow.camera.bottom = -80;
    }
    if (Config.visuals.sunLightIntensity > 0) this.scene.add(sun);
    if (Config.visuals.fillLightIntensity > 0) {
      const fill = new THREE.DirectionalLight(light.fill, Config.visuals.fillLightIntensity);
      fill.position.set(30, 22, -34);
      fill.castShadow = false;
      this.scene.add(fill);
    }
  }

  setupEnvironmentLighting() {
    if (Config.visuals.environmentLightIntensity <= 0) return;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const environmentScene = new RoomEnvironment();
    const environmentTexture = pmrem.fromScene(environmentScene).texture;
    this.scene.environment = environmentTexture;
    this.scene.environmentIntensity = Config.visuals.environmentLightIntensity;
    environmentScene.dispose?.();
    pmrem.dispose();
  }

  loadProjectileTextures(frameUrls) {
    const loader = new THREE.TextureLoader();
    return frameUrls.map((url) => {
      const texture = loader.load(url);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.generateMipmaps = false;
      return texture;
    });
  }

  createEnvironment() {
    const groundGeometry = new THREE.CircleGeometry(Config.map.radius, Config.performance.groundSegments);
    this.applyPlanarTileUv(groundGeometry, Config.visuals.floorTileSize);
    const ground = new THREE.Mesh(
      groundGeometry,
      this.createGroundMaterial()
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
    if (this.isWaterStage) {
      this.createWaterStageEnvironment(ground);
    }

    const boundary = new THREE.Mesh(
      new THREE.RingGeometry(Config.map.radius - 0.55, Config.map.radius + 0.25, Config.performance.groundSegments),
      new THREE.MeshBasicMaterial({ color: 0x83a97c, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    boundary.rotation.x = -Math.PI / 2;
    boundary.position.y = this.isWaterStage ? 0.09 : 0.035;
    this.scene.add(boundary);

    if (this.isWaterStage) {
      this.createWaterStageDecor();
    } else if (Config.visuals.useAssetModels) {
      this.createInstancedDecor(['grass0', 'grass1', 'grass2'], 780, 0.55, 1.6, false);
      this.createInstancedDecor(['rock0', 'rock1', 'rock2'], 120, 0.65, 1.8, false);
      this.createInstancedDecor(['tree0', 'tree1', 'tree2', 'tree3'], 96, 0.95, 1.8, true);
    } else if (Config.visuals.usePrimitiveDecor) {
      this.createPrimitiveDecor();
    }
    if (Config.visuals.useBackgroundObjects) {
      if (this.isWaterStage) this.loadWaterStageProps();
      else this.loadBackgroundObjects();
    }
    if (this.stageId === 1 && this.chapterPumpEnabled) this.loadChapterPump();
  }

  createWaterStageEnvironment(ground) {
    const tileSize = Config.visuals.waterStageTileSize;
    const bedMap = loadTiledTexture(WATER_STAGE_BED_TEXTURE_URL, this.renderer);
    ground.material.dispose();
    ground.material = createWaterStageTerrainMaterial({
      patches: WATER_STAGE_LAND_PATCHES,
      landMap: loadTiledTexture(WATER_STAGE_LAND_TEXTURE_URL, this.renderer),
      shoreMap: loadTiledTexture(WATER_STAGE_SHORE_TEXTURE_URL, this.renderer),
      bedMap,
      tileSize
    });

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(Config.map.radius, Config.performance.groundSegments),
      createWaterSurfaceMaterial({
        patches: WATER_STAGE_LAND_PATCHES,
        bedMap,
        normalMap: createWaveNormalTexture(),
        tileSize,
        sunDirection: this.sunDirection,
        sunColor: this.stage.light.sun,
        skyColor: this.stage.light.sky
      })
    );
    water.name = 'WaterStageSurface';
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.06;
    water.renderOrder = 0;
    this.scene.add(water);
    this.waterSurface = water;
  }

  waterStageShoreDistance(position) {
    return waterStageShoreDistance(WATER_STAGE_LAND_PATCHES, position.x, position.z);
  }

  randomWaterStagePoint(minShore, maxShore, minCenterDistance = 0) {
    let point = randomPointInCircle(Config.map.radius - 4, minCenterDistance);
    for (let attempt = 0; attempt < 40; attempt++) {
      const shore = this.waterStageShoreDistance(point);
      if (shore >= minShore && shore <= maxShore) return point;
      point = randomPointInCircle(Config.map.radius - 4, minCenterDistance);
    }
    return point;
  }

  isWaterStageLand(position, margin = 1) {
    if (!this.isWaterStage) return true;
    return WATER_STAGE_LAND_PATCHES.some((patch) => {
      const dx = position.x - patch.x;
      const dz = position.z - patch.z;
      const cosine = Math.cos(patch.rotation);
      const sine = Math.sin(patch.rotation);
      const localX = dx * cosine + dz * sine;
      const localZ = -dx * sine + dz * cosine;
      const radiusX = patch.radius * patch.scaleX * margin;
      const radiusZ = patch.radius * patch.scaleZ * margin;
      return (localX * localX) / (radiusX * radiusX) + (localZ * localZ) / (radiusZ * radiusZ) <= 1;
    });
  }

  isWaterPosition(position) {
    return this.isWaterStage && !this.isWaterStageLand(position, 0.96);
  }

  randomWaterStageLandPoint(inset = 0.82) {
    const totalArea = WATER_STAGE_LAND_PATCHES.reduce(
      (sum, patch) => sum + patch.radius * patch.radius * patch.scaleX * patch.scaleZ,
      0
    );
    let selection = Math.random() * totalArea;
    let patch = WATER_STAGE_LAND_PATCHES[0];
    for (const candidate of WATER_STAGE_LAND_PATCHES) {
      selection -= candidate.radius * candidate.radius * candidate.scaleX * candidate.scaleZ;
      if (selection <= 0) {
        patch = candidate;
        break;
      }
    }
    const angle = Math.random() * TAU;
    const distance = Math.sqrt(Math.random()) * patch.radius * inset;
    const localX = Math.cos(angle) * distance * patch.scaleX;
    const localZ = Math.sin(angle) * distance * patch.scaleZ;
    const cosine = Math.cos(patch.rotation);
    const sine = Math.sin(patch.rotation);
    return new THREE.Vector3(
      patch.x + localX * cosine - localZ * sine,
      0,
      patch.z + localX * sine + localZ * cosine
    );
  }

  createWaterStageDecor() {
    const texture = new THREE.TextureLoader().load(WATER_STAGE_REEDS_TEXTURE_URL);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    const reedHeight = 2.4;
    const cards = [0, 1, 2].map((index) => {
      const card = new THREE.PlaneGeometry(reedHeight * 0.667, reedHeight);
      card.translate(0, reedHeight * 0.5, 0);
      card.rotateY(index * Math.PI / 3);
      return card;
    });
    const reedGeometry = mergeGeometries(cards);
    cards.forEach((card) => card.dispose());
    // Upward normals keep both sides of the crossed cards evenly lit.
    const normals = reedGeometry.getAttribute('normal');
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
    const reedMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9
    });
    const windTime = { value: 0 };
    reedMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float windBend = pow(clamp(position.y / ${reedHeight.toFixed(1)}, 0.0, 1.0), 2.0);
float windPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
transformed.x += sin(uWindTime * 1.4 + windPhase) * 0.11 * windBend;
transformed.z += cos(uWindTime * 1.1 + windPhase * 1.3) * 0.07 * windBend;`
        );
    };
    this.reedWindTime = windTime;

    const reedsPerClump = 5;
    const reeds = new THREE.InstancedMesh(reedGeometry, reedMaterial, WATER_STAGE_REED_CLUMPS * reedsPerClump);
    reeds.name = 'WaterStageReeds';
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const position = new THREE.Vector3();
    let index = 0;
    for (let clump = 0; clump < WATER_STAGE_REED_CLUMPS; clump++) {
      const center = this.randomWaterStagePoint(-0.6, 3.2, Config.map.safeRadius + 4);
      for (let i = 0; i < reedsPerClump; i++) {
        const angle = Math.random() * TAU;
        const distance = Math.sqrt(Math.random()) * 1.7;
        position.set(center.x + Math.cos(angle) * distance, 0, center.z + Math.sin(angle) * distance);
        quaternion.setFromEuler(new THREE.Euler(0, Math.random() * TAU, 0));
        const size = randRange(0.62, 1.15);
        scale.set(size * randRange(0.85, 1.2), size, size * randRange(0.85, 1.2));
        matrix.compose(position, quaternion, scale);
        reeds.setMatrixAt(index++, matrix);
      }
    }
    reeds.instanceMatrix.needsUpdate = true;
    this.scene.add(reeds);
    if (waterShoreDecorEnabled(Config, window.location.search)) this.createWaterLiliesAndPebbles(windTime);
  }

  // B1-6 の続き（2026-12-11）: 岸から少し離れた水面に睡蓮の葉の群れ、水際の浅い所に小石。見た目だけ。
  createWaterLiliesAndPebbles(windTime) {
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const position = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    const pads = [];
    for (let cluster = 0; cluster < WATER_STAGE_LILY_CLUSTERS; cluster++) {
      const center = this.randomWaterStagePoint(2.2, 7.5, Config.map.safeRadius + 5);
      const count = 3 + Math.floor(Math.random() * 4);
      for (const pad of layoutLilyCluster(center, count)) {
        if (this.waterStageShoreDistance(new THREE.Vector3(pad.x, 0, pad.z)) > 1.2) pads.push(pad);
      }
    }
    const padMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 });
    padMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float padPhase = instanceMatrix[3].x * 0.51 + instanceMatrix[3].z * 0.29;
float padTurn = sin(uWindTime * 0.35 + padPhase) * 0.09;
transformed.xz = mat2(cos(padTurn), -sin(padTurn), sin(padTurn), cos(padTurn)) * transformed.xz;`
        );
    };
    const lilies = new THREE.InstancedMesh(createLilyPadGeometry(), padMaterial, Math.max(1, pads.length));
    lilies.name = 'WaterStageLilyPads';
    lilies.receiveShadow = true;
    const padTint = new THREE.Color();
    pads.forEach((pad, index) => {
      position.set(pad.x, 0.075, pad.z);
      quaternion.setFromAxisAngle(up, pad.rotation);
      scale.set(pad.size, 1, pad.size);
      matrix.compose(position, quaternion, scale);
      lilies.setMatrixAt(index, matrix);
      // 葉ごとに少しだけ色を変える（若い葉は明るく、古い葉は黄ばむ）。
      lilies.setColorAt(index, padTint.setRGB(randRange(0.82, 1.05), randRange(0.85, 1.05), randRange(0.75, 0.95)));
    });
    if (lilies.instanceColor) lilies.instanceColor.needsUpdate = true;
    lilies.count = pads.length;
    lilies.instanceMatrix.needsUpdate = true;
    this.scene.add(lilies);

    const pebbleMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0 });
    const pebbles = new THREE.InstancedMesh(createPebbleGeometry(), pebbleMaterial, WATER_STAGE_PEBBLES);
    pebbles.name = 'WaterStagePebbles';
    pebbles.receiveShadow = true;
    const color = new THREE.Color();
    const pebbleColors = [0x5f6458, 0x4c5448, 0x6b6656, 0x55604d];
    for (let i = 0; i < WATER_STAGE_PEBBLES; i++) {
      const center = this.randomWaterStagePoint(-0.3, 1.8, Config.map.safeRadius + 3);
      // 3〜4 個ずつ寄せて置くと、水際に小石の溜まりができる。
      const offsetAngle = Math.random() * TAU;
      const offset = Math.random() * 0.6;
      position.set(center.x + Math.cos(offsetAngle) * offset, -0.03 - Math.random() * 0.05, center.z + Math.sin(offsetAngle) * offset);
      quaternion.setFromEuler(new THREE.Euler(randRange(-0.15, 0.15), Math.random() * TAU, randRange(-0.15, 0.15)));
      const size = randRange(0.25, 0.55);
      scale.set(size * randRange(0.9, 1.4), size, size * randRange(0.8, 1.1));
      matrix.compose(position, quaternion, scale);
      pebbles.setMatrixAt(i, matrix);
      color.setHex(pebbleColors[i % pebbleColors.length]);
      pebbles.setColorAt(i, color);
    }
    pebbles.instanceMatrix.needsUpdate = true;
    if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
    this.scene.add(pebbles);
  }

  async loadWaterStageProps() {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      const assetIndexes = [...new Set([...WATER_STAGE_BUILDINGS.map((entry) => entry.asset), 4, 5, 6])];
      const scenes = new Map();
      await Promise.all(assetIndexes.map(async (assetIndex) => {
        const gltf = await loader.loadAsync(BACKGROUND_OBJECTS[assetIndex].url);
        scenes.set(assetIndex, gltf.scene);
      }));

      let waterContacts = 0;
      WATER_STAGE_BUILDINGS.forEach((entry, index) => {
        const object = scenes.get(entry.asset).clone(true);
        object.name = `WaterStageBuilding${index + 1}`;
        this.prepareBackgroundModel(object);
        object.rotation.y = entry.rotation;
        this.fitObjectHeight(object, entry.height, true);
        object.position.x += entry.x;
        object.position.z += entry.z;
        object.position.y -= entry.sink ?? 0;
        this.scene.add(object);
        this.backgroundObjects.push(object);
        const obstacle = this.registerBuildingObstacle(object, entry);
        if (obstacle && this.waterStageShoreDistance(obstacle.position) > -obstacle.radius) {
          obstacle.waterContact = this.waterSurface.material.uniforms.uContacts.value[waterContacts++];
          obstacle.waterContact?.set(obstacle.position.x, obstacle.position.z, obstacle.radius * 0.9);
        }
      });

      const rockPoints = [
        ...Array.from({ length: WATER_STAGE_SHORE_ROCKS }, () => this.randomWaterStagePoint(-1.4, 1.2, Config.map.safeRadius + 3)),
        ...Array.from({ length: WATER_STAGE_ISLAND_ROCKS }, () => this.randomWaterStagePoint(-14, -3, Config.map.safeRadius + 3))
      ];
      const shoreRocksFromUrl = new URLSearchParams(window.location.search).get('shoreRocks');
      const handmadeRocks = shoreRocksFromUrl === null ? Boolean(Config.visuals.handmadeShoreRocks) : shoreRocksFromUrl !== '0';
      if (handmadeRocks) {
        // B1-6: 手作りの石（低い 3 個の寄せ集め）なので、元の岩より少し低く置いて同じくらいの見た目の大きさにする。
        const shoreRocks = await loader.loadAsync(WATER_STAGE_SHORE_ROCKS_URL);
        this.addInstancedWaterStageProp(shoreRocks.scene, 'WaterStageRocks', rockPoints, 0.38, 0.85, -0.08);
      } else {
        this.addInstancedWaterStageProp(scenes.get(6), 'WaterStageRocks', rockPoints, 0.55, 1.35, -0.12);
      }
      const patchPoints = Array.from({ length: WATER_STAGE_GROUND_PATCHES }, () => this.randomWaterStagePoint(-16, -3.5, 9));
      this.addInstancedWaterStageProp(scenes.get(4), 'WaterStageGroundPatches', patchPoints.slice(0, 4), 0.16, 0.2, 0.01, 3.2);
      this.addInstancedWaterStageProp(scenes.get(5), 'WaterStageMossPatches', patchPoints.slice(4), 0.3, 0.4, 0.01, 3.2);
    } catch (error) {
      console.warn('Failed to load one or more water stage props.', error);
    }
  }

  addInstancedWaterStageProp(sourceScene, name, points, minHeight, maxHeight, yOffset, footprint = null) {
    sourceScene.updateMatrixWorld(true);
    let sourceMesh = null;
    sourceScene.traverse((child) => {
      if (!sourceMesh && child.isMesh) sourceMesh = child;
    });
    if (!sourceMesh || points.length === 0) return;
    const geometry = sourceMesh.geometry.clone().applyMatrix4(sourceMesh.matrixWorld);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    geometry.translate(-center.x, -box.min.y, -center.z);
    const material = Array.isArray(sourceMesh.material) ? sourceMesh.material[0].clone() : sourceMesh.material.clone();
    this.applyMaterialBrightness(material, Config.visuals.backgroundModelBrightness);
    const instanced = new THREE.InstancedMesh(geometry, material, points.length);
    instanced.name = name;
    instanced.receiveShadow = true;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    points.forEach((point, index) => {
      const height = randRange(minHeight, maxHeight);
      const verticalScale = height / Math.max(size.y, 0.0001);
      // Flat ground patches are sized by footprint so they stay thin decals.
      const horizontalScale = footprint
        ? footprint * randRange(0.8, 1.25) / Math.max(size.x, size.z, 0.0001)
        : verticalScale * randRange(0.85, 1.2);
      point.y = yOffset;
      quaternion.setFromEuler(new THREE.Euler(0, Math.random() * TAU, 0));
      scale.set(horizontalScale, verticalScale, horizontalScale);
      matrix.compose(point, quaternion, scale);
      instanced.setMatrixAt(index, matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    this.scene.add(instanced);
  }

  applyPlanarTileUv(geometry, tileSize) {
    const position = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      uv.setXY(i, (x + Config.map.radius) / tileSize, (y + Config.map.radius) / tileSize);
    }
    uv.needsUpdate = true;
  }

  createGroundMaterial() {
    if (!Config.visuals.useFloorTexture) {
      return Config.visuals.useUnlitGround
        ? new THREE.MeshBasicMaterial({ color: 0x304531 })
        : new THREE.MeshStandardMaterial({ color: 0x304531, roughness: 0.95, metalness: 0.0 });
    }
    const texture = new THREE.TextureLoader().load(FLOOR_TEXTURE_URL);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    return Config.visuals.useUnlitGround
      ? new THREE.MeshBasicMaterial({
        map: texture,
        color: Config.visuals.floorTextureTint
      })
      : new THREE.MeshStandardMaterial({
        map: texture,
        color: Config.visuals.floorTextureTint,
        roughness: 0.92,
        metalness: 0.0
      });
  }

  createInstancedDecor(keys, totalCount, minScale, maxScale, outerOnly) {
    const perKey = Math.ceil(totalCount / keys.length);
    for (const key of keys) {
      const sample = this.assets.cloneFirstMesh(key);
      if (!sample) continue;
      const material = sample.material?.clone?.() ?? new THREE.MeshStandardMaterial({ color: 0x7da36d });
      const instanced = new THREE.InstancedMesh(sample.geometry, material, perKey);
      instanced.name = `Instanced_${key}`;
      instanced.castShadow = true;
      instanced.receiveShadow = true;
      const matrix = new THREE.Matrix4();
      const quaternion = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      for (let i = 0; i < perKey; i++) {
        const position = outerOnly
          ? randomPointInCircle(Config.map.radius - 3, Config.map.radius * 0.52)
          : randomPointInCircle(Config.map.radius - 4, Config.map.safeRadius + 2);
        quaternion.setFromEuler(new THREE.Euler(0, Math.random() * TAU, 0));
        const size = randRange(minScale, maxScale);
        scale.set(size, size, size);
        matrix.compose(position, quaternion, scale);
        instanced.setMatrixAt(i, matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
      this.scene.add(instanced);
    }
  }

  createPrimitiveDecor() {
    const multiplier = Config.performance.decorMultiplier;
    this.createPrimitiveInstancedDecor(
      'PrimitiveGrass',
      new THREE.ConeGeometry(0.12, 0.65, 3),
      new THREE.MeshStandardMaterial({ color: 0x4f8a54, roughness: 0.9 }),
      Math.round(780 * multiplier),
      0.65,
      1.45,
      false
    );
    this.createPrimitiveInstancedDecor(
      'PrimitiveRocks',
      new THREE.DodecahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0x6f7970, roughness: 0.95 }),
      Math.round(120 * multiplier),
      0.55,
      1.35,
      false
    );
    this.createPrimitiveInstancedDecor(
      'PrimitiveTrees',
      new THREE.ConeGeometry(0.85, 2.6, 6),
      new THREE.MeshStandardMaterial({ color: 0x315f39, roughness: 0.86 }),
      Math.round(96 * multiplier),
      0.85,
      1.55,
      true
    );
  }

  createPrimitiveInstancedDecor(name, geometry, material, count, minScale, maxScale, outerOnly) {
    const instanced = new THREE.InstancedMesh(geometry, material, count);
    instanced.name = name;
    instanced.castShadow = true;
    instanced.receiveShadow = true;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const position = outerOnly
        ? randomPointInCircle(Config.map.radius - 3, Config.map.radius * 0.52)
        : randomPointInCircle(Config.map.radius - 4, Config.map.safeRadius + 2);
      position.y = name === 'PrimitiveGrass' ? 0.32 : name === 'PrimitiveTrees' ? 1.3 : 0.38;
      quaternion.setFromEuler(new THREE.Euler(0, Math.random() * TAU, 0));
      const size = randRange(minScale, maxScale);
      scale.set(size, size, size);
      matrix.compose(position, quaternion, scale);
      instanced.setMatrixAt(i, matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    this.scene.add(instanced);
  }

  async loadGameplayModels() {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      const entries = Object.entries(GAMEPLAY_MODELS)
        .filter(([key]) => !(key === 'xpCrystal' && Config.performance.usePrimitiveXp))
        .filter(([, entry]) => !entry.tripo || this.tripoEnemyModelsEnabled);
      await Promise.all(entries.map(async ([key, entry]) => {
        try {
          const gltf = await loader.loadAsync(entry.url);
          const template = gltf.scene;
          template.name = `${key}Template`;
          this.prepareGameplayModel(template, entry, true);
          this.fitObjectHeight(template, entry.height, entry.centerXZ);
          this.modelTemplates.set(key, {
            template,
            animations: gltf.animations ?? []
          });
        } catch (error) {
          console.warn(`Failed to load gameplay model: ${key}`, error);
        }
      }));
      if (pickupModelsEnabled() && !pickupModelsInstalled) {
        pickupModelsInstalled = true;
        await Promise.all(Object.entries(PICKUP_MODELS).map(async ([type, url]) => {
          try {
            const gltf = await loader.loadAsync(url);
            let geometry = null;
            gltf.scene.traverse((child) => { if (!geometry && child.isMesh) geometry = child.geometry; });
            if (geometry) installPickupModel(type, geometry, Config.pickups.models.size);
          } catch (error) {
            console.warn(`Failed to load pickup model: ${type}`, error);
          }
        }));
      }
    } catch (error) {
      console.warn('Failed to initialize gameplay model loader.', error);
    }
  }

  cloneGameplayModel(key) {
    const source = this.modelTemplates.get(key);
    const template = source?.template ?? source;
    if (!template) return null;
    const object = template.userData.hasSkinnedMesh ? cloneSkeleton(template) : template.clone(true);
    if (source?.animations?.length) object.animations = source.animations;
    this.prepareGameplayModel(object, GAMEPLAY_MODELS[key], false);
    return object;
  }

  prepareGameplayModel(object, entry = {}, cloneMaterials = false) {
    let hasSkinnedMesh = false;
    object.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        if (child.isSkinnedMesh) hasSkinnedMesh = true;
        child.castShadow = Config.performance.enableShadows;
        child.receiveShadow = true;
        child.visible = true;
        if (!child.material) return;
        if (cloneMaterials) {
          child.material = Array.isArray(child.material)
            ? child.material.map((material) => material.clone())
            : child.material.clone();
        }
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        for (const material of materials) {
          this.prepareGameplayMaterial(material, entry);
        }
      }
    });
    object.userData.hasSkinnedMesh = object.userData.hasSkinnedMesh || hasSkinnedMesh;
  }

  prepareGameplayMaterial(material, entry = {}) {
    if (!material) return;
    if (entry.forceOpaque) {
      material.transparent = false;
      material.opacity = 1;
      material.alphaTest = 0;
      material.alphaMap = null;
      material.depthWrite = true;
      material.depthTest = true;
      material.side = THREE.DoubleSide;
      material.blending = THREE.NormalBlending;
    }
    material.needsUpdate = true;
  }

  async loadBackgroundObjects() {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      await Promise.all(BACKGROUND_OBJECTS.map(async (entry, assetIndex) => {
        const gltf = await loader.loadAsync(entry.url);
          const baseCount = entry.count ?? 1;
          const count = baseCount <= 1
            ? baseCount
            : Math.max(1, Math.round(baseCount * Config.performance.backgroundObjectMultiplier));
        for (let copyIndex = 0; copyIndex < count; copyIndex++) {
          const object = gltf.scene.clone(true);
          object.name = `BackgroundObject${assetIndex + 1}_${copyIndex + 1}`;
          this.prepareBackgroundModel(object);
          this.fitObjectHeight(object, entry.height);
          const placementIndex = this.backgroundObjects.length;
          const angle = placementIndex * 2.399963 + assetIndex * 0.41;
          const distance = randRange(entry.minRadius ?? Config.map.radius * 0.42, Config.map.radius - 8);
          object.position.x = Math.sin(angle) * distance;
          object.position.z = Math.cos(angle) * distance;
          object.rotation.y = randRange(0, TAU);
          this.scene.add(object);
          this.backgroundObjects.push(object);
          this.registerBuildingObstacle(object, entry);
        }
      }));
    } catch (error) {
      console.warn('Failed to load one or more background GLB objects.', error);
    }
  }

  prepareBackgroundModel(object) {
    object.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = Config.performance.enableShadows;
        child.receiveShadow = true;
        if (child.material) {
          child.material = Array.isArray(child.material)
            ? child.material.map((material) => material.clone())
            : child.material.clone();
          if (Config.visuals.useUnlitBackgroundModels) {
            child.material = Array.isArray(child.material)
              ? child.material.map((material) => this.createUnlitModelMaterial(material, Config.visuals.backgroundModelBrightness))
              : this.createUnlitModelMaterial(child.material, Config.visuals.backgroundModelBrightness);
          }
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          const brightness = Config.visuals.useUnlitBackgroundModels ? 1 : Config.visuals.backgroundModelBrightness;
          for (const material of materials) {
            this.applyMaterialBrightness(material, brightness);
          }
        }
      }
    });
  }

  createUnlitModelMaterial(source, brightness = 1) {
    const color = source?.color?.clone?.() ?? new THREE.Color(0xffffff);
    color.multiplyScalar(brightness);
    const material = new THREE.MeshBasicMaterial({
      map: source?.map ?? null,
      color,
      side: THREE.DoubleSide,
      transparent: false,
      alphaMap: source?.alphaMap ?? null,
      alphaTest: (source?.transparent || source?.alphaMap) ? 0.35 : 0,
      depthWrite: true
    });
    material.name = source?.name ? `${source.name}_Unlit` : 'Background_Unlit';
    if (material.map) {
      material.map.colorSpace = THREE.SRGBColorSpace;
      material.map.needsUpdate = true;
    }
    material.needsUpdate = true;
    return material;
  }

  applyMaterialBrightness(material, brightness = 1) {
    if (!material || brightness >= 0.999) return;
    if (material.color) material.color.multiplyScalar(brightness);
    if (material.emissive) material.emissive.multiplyScalar(brightness);
    if ('emissiveIntensity' in material) material.emissiveIntensity *= brightness;
    if ('envMapIntensity' in material) material.envMapIntensity *= brightness;
    material.needsUpdate = true;
  }

  registerBuildingObstacle(object, entry) {
    if ((entry.height ?? 0) < Config.map.buildingCollisionMinHeight) return null;
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = clamp(
      Math.max(size.x, size.z) * Config.map.buildingCollisionRadiusScale,
      Config.map.buildingCollisionMinRadius,
      Config.map.buildingCollisionMaxRadius
    );
    const obstacle = {
      object,
      position: new THREE.Vector3(center.x, 0, center.z),
      radius,
      height: size.y,
      hp: Math.round(Config.map.buildingHp * clamp(size.y / Config.map.buildingCollisionMinHeight, 0.85, 1.45)),
      dead: false
    };
    obstacle.maxHp = obstacle.hp;
    object.userData.buildingObstacle = obstacle;
    this.buildingObstacles.push(obstacle);
    return obstacle;
  }

  findBuildingsInRadius(position, radius, out = this.scratchBuildings) {
    out.length = 0;
    for (const building of this.buildingObstacles) {
      if (building.dead) continue;
      const hitRadius = radius + building.radius;
      if (horizontalDistanceSq(position, building.position) <= hitRadius * hitRadius) out.push(building);
    }
    return out;
  }

  findBuildingHit(position, radius, y = 0) {
    for (const building of this.buildingObstacles) {
      if (building.dead || y > building.height + radius + 0.8) continue;
      const hitRadius = radius + building.radius;
      if (horizontalDistanceSq(position, building.position) <= hitRadius * hitRadius) return building;
    }
    return null;
  }

  isBlockedByBuilding(position, radius) {
    return Boolean(this.findBuildingHit(position, radius, 0));
  }

  resolveBuildingCollision(position, radius) {
    let blocked = null;
    for (const building of this.buildingObstacles) {
      if (building.dead) continue;
      const minDistance = radius + building.radius;
      const dx = position.x - building.position.x;
      const dz = position.z - building.position.z;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq >= minDistance * minDistance) continue;
      blocked = building;
      if (distanceSq <= 0.0001) {
        position.x += minDistance;
        continue;
      }
      const distance = Math.sqrt(distanceSq);
      const push = (minDistance - distance) / distance;
      position.x += dx * push;
      position.z += dz * push;
    }
    return blocked;
  }

  damageBuilding(building, amount, origin = null) {
    if (!building || building.dead) return false;
    building.hp -= amount;
    this.spawnHitSpark(building.position, 0xe4d2a2);
    if (building.hp > 0) return false;
    this.collapseBuilding(building, origin);
    return true;
  }

  collapseBuilding(building, origin = null) {
    if (building.dead) return;
    building.dead = true;
    building.waterContact?.setZ(0);
    const object = building.object;
    const startY = object.position.y;
    const startScale = object.scale.clone();
    const startRotation = object.rotation.clone();
    const impact = origin ?? this.player?.position ?? building.position;
    const angle = Math.atan2(building.position.z - impact.z, building.position.x - impact.x);
    const duration = Config.map.buildingCollapseSeconds;
    this.shake = Math.max(this.shake, 0.28);
    this.playSfx('projectileHit', { volume: 0.62, cooldown: 0.035 });
    this.spawnParticleBurst(building.position, 58, 0xc9b796, building.radius * 1.35, 0.75);
    this.spawnRingEffect(building.position, building.radius * 1.55, 0xd6c29b, 0.48, 0.5);
    this.effects.push({
      object,
      life: duration,
      duration,
      dispose: false,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const eased = t * t * (3 - 2 * t);
        object.position.y = startY - building.height * 0.22 * eased;
        object.rotation.x = startRotation.x + Math.sin(angle) * 0.55 * eased;
        object.rotation.z = startRotation.z - Math.cos(angle) * 0.55 * eased;
        object.scale.set(
          startScale.x * (1 - eased * 0.12),
          startScale.y * (1 - eased * 0.58),
          startScale.z * (1 - eased * 0.12)
        );
      }
    });
  }

  fitObjectHeight(object, targetHeight, centerXZ = false) {
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    if (size.y > 0.0001) {
      object.scale.multiplyScalar(targetHeight / size.y);
      object.updateMatrixWorld(true);
      const fittedBox = new THREE.Box3().setFromObject(object);
      if (centerXZ) {
        const center = fittedBox.getCenter(new THREE.Vector3());
        object.position.x -= center.x;
        object.position.z -= center.z;
      }
      object.position.y -= fittedBox.min.y;
    }
  }

  spawnInitialEggs() {
    for (let i = 0; i < Config.map.initialEggs; i++) {
      const point = i < 2
        ? this.findEggSpawnPosition(this.player.position, 12, 19)
        : randomPointInCircle(Config.map.radius * 0.52, 14);
      if (!point) continue;
      this.spawnEgg(point);
    }
  }

  spawnInitialEnemies() {
    for (let i = 0; i < Config.map.initialEnemies; i++) {
      const point = this.findEnemySpawnPosition(14, 19);
      if (point) this.spawnEnemy('chaser', point);
    }
  }

  updateStageBeats() {
    const beats = Config.map.stageBeats;
    while (this.nextStageBeat < beats.length && this.elapsed >= beats[this.nextStageBeat].at) {
      const beat = beats[this.nextStageBeat++];
      this.spawnBeat(beat);
      if (this.pacingEnabled && Config.pacing.announce && beat.at < Config.pacing.untilSeconds
        && this.hud.messageTimer <= 0) this.showMessage(Config.pacing.announceText, 1.4);
    }
    // 縛り蔓の章では、最初の1体を見える距離に出して紹介する。
    if (this.vinesActive && !this.vineIntroduced && this.elapsed >= this.vineConfig.introAt) {
      this.vineIntroduced = true;
      const point = this.findEnemySpawnPosition(11, 15);
      if (point) this.spawnEnemy('vine', point);
    }
    if (!this.pacingEnabled) return;
    // A5: small extra waves in the quiet valleys, then a surge / lull in how fast eggs hatch.
    const ripples = Config.pacing.ripples;
    while (this.nextRipple < ripples.length && this.elapsed >= ripples[this.nextRipple].at) {
      this.spawnBeat(ripples[this.nextRipple++]);
    }
    this.pacingState = pacingPhase(this.elapsed, this.waveTimes, Config.pacing);
  }

  spawnBeat(beat) {
    for (let i = 0; i < beat.eggs; i++) {
      const point = this.findEggSpawnPosition(this.player.position, 13, 25);
      if (point) this.spawnEgg(point);
    }
    for (const type of beat.enemies) {
      const point = this.findEnemySpawnPosition(14, 24);
      if (point) this.spawnEnemy(type, point);
    }
  }

  // A5: waves and lulls (Config.pacing, ?pacing=0 turns them off).
  get pacingEnabled() {
    if (this._pacingEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('pacing');
      this._pacingEnabled = fromUrl === null ? Boolean(Config.pacing?.enabled) : fromUrl !== '0';
    }
    return this._pacingEnabled;
  }

  findEnemySpawnPosition(minDistance, maxDistance) {
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * TAU;
      const distance = randRange(minDistance, maxDistance);
      const point = new THREE.Vector3(
        this.player.position.x + Math.sin(angle) * distance,
        0,
        this.player.position.z + Math.cos(angle) * distance
      );
      if (Math.hypot(point.x, point.z) > Config.map.radius - 5) continue;
      if (!this.isBlockedByBuilding(point, 1.5)) return point;
    }
    return null;
  }

  frame() {
    const dt = Math.min(0.033, this.clock.getDelta());
    if (this.waterSurface) this.waterSurface.material.uniforms.uTime.value += dt;
    if (this.reedWindTime) this.reedWindTime.value += dt;
    this.update(dt);
    this.render();
    requestAnimationFrame(() => this.frame());
  }

  update(dt) {
    this.input.beginFrame();
    this.handleGlobalInput();
    this.touchControls.setEnabled(this.state === 'playing');
    this.updateBgmState();
    this.updateChapterPump(dt);
    if (this.state === 'playing') {
      const realDt = dt;
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - realDt);
        dt *= Config.feel.hitStop.timeScale;
      }
      this.elapsed += dt;
      this.hintTimer = Math.max(0, this.hintTimer - realDt);
      if (this.hintTimer <= 0) this.hint = '';
      this.shake = Math.max(0, this.shake - realDt * 1.7);
      this.updateSpawnPause(dt);
      if (!this.motherSpawned && this.elapsed >= Config.map.motherSpawnSeconds) this.spawnMotherEgg();
      if (!this.lastMinuteCalled && this.elapsed >= Config.map.playSeconds - 60) {
        this.lastMinuteCalled = true;
        if (Config.audio.cueVoices) this.playVoice('lastMinute', { volume: 0.9 });
      }
      // B2-1: ticks and a gong when little time is left and the boss still stands (the one-minute mark is taken by the boss's horn).
      if (!this.timeWarningCalled && Config.audio.newSfx && Config.audio.timeWarningSeconds > 0
        && this.elapsed >= Config.map.playSeconds - Config.audio.timeWarningSeconds) {
        this.timeWarningCalled = true;
        if (this.bossEggs.some((egg) => !egg.dead)) this.playSfx('timeWarning', { volume: 0.7 });
      }
      this.updateStageBeats();
      this.enemyGrid.rebuild(this.enemies);
      this.player.update(dt, this.input);
      this.updateVineBind(dt);
      this.updateBurstReadyVoice();
      if (this.playerTrail) this.updatePlayerTrail(dt);
      if (this.rootsuckersActive) this.updateDryGround(dt);
      if (this.swarmFlocks.length) this.updateSwarmFlocks(dt);
      for (const egg of this.eggs) egg.update(dt);
      for (const mother of this.bossEggs) mother.update(dt);
      this.updateBossTide(dt);
      for (const enemy of this.enemies) enemy.update(dt);
      this.enemyGrid.rebuild(this.enemies);
      for (const projectile of this.projectiles) projectile.update(dt);
      for (const orb of this.xpOrbs) orb.update(dt);
      this.updateEffects(dt);
      this.cleanupLists();
      this.ensureEggsExist();
      if (this.elapsed >= Config.map.playSeconds && (!this.motherEgg || !this.motherEgg.dead)) {
        this.finish(false, `${Config.map.playSeconds / 60}分以内に${getBossName(this.stage)}を破壊できませんでした`);
      }
    }
    if (this.state === 'dying') {
      this.deathTimer = Math.max(0, this.deathTimer - dt);
      if (!this.deathBlackoutStarted) {
        this.updateDeathWorld(dt);
        this.player.updateDeath(dt);
      }
      this.updateDeathBlackout(dt);
      if (this.deathTimer <= 0) {
        this.finish(false, 'HPが尽きました');
        this.input.endFrame();
        return;
      }
    }
    if (this.state === 'result' && this.deathWorldActive) {
      this.updateDeathBlackout(dt);
      if (!this.deathBlackoutStarted) {
        this.updateDeathWorld(dt);
        this.player.updateDeath(dt);
      }
    }
    this.updateCamera(dt);
    if (this.hud && this.player) this.hud.update(dt);
    this.touchControls.setEnabled(this.state === 'playing');
    this.input.endFrame();
  }

  updateCamera(dt) {
    if (!this.cameraRig) return;
    if (this.state === 'playing' || (this.state === 'dying' && !this.deathBlackoutStarted)) {
      this.cameraRig.setFocusPoint(this.cameraFocusPoint());
      this.cameraRig.update(dt, this.shake);
    }
  }

  // A49: while the floodgate mother is stunned, the camera leans toward it (Config.camera.stunFocus).
  cameraFocusPoint() {
    const mother = this.motherEgg;
    if (this.state !== 'playing' || !mother || mother.dead || mother.floodgate?.state !== 'surfaced') return null;
    return mother.position;
  }

  settleCamera() {
    this.shake = 0;
    this.cameraRig?.update(0, 0);
  }

  updateDeathBlackout(dt) {
    if (!this.deathWorldActive || !this.player?.dead) return;
    this.deathElapsed += dt;
    if (this.deathBlackoutStarted) return;
    if (this.deathElapsed < Config.visuals.playerDeathBlackoutSeconds) return;
    this.deathBlackoutStarted = true;
    this.hud.showDeathBlackout(true);
    this.settleCamera();
  }

  updateDeathWorld(dt) {
    this.elapsed += dt;
    this.hintTimer = Math.max(0, this.hintTimer - dt);
    if (this.hintTimer <= 0) this.hint = '';
    this.shake = Math.max(0, this.shake - dt * 1.7);
    this.updateSpawnPause(dt);
    this.updateVineBind(dt);
    if (!this.motherSpawned && this.elapsed >= Config.map.motherSpawnSeconds) this.spawnMotherEgg();
    this.enemyGrid.rebuild(this.enemies);
    for (const egg of this.eggs) egg.update(dt);
    for (const mother of this.bossEggs) mother.update(dt);
    for (const enemy of this.enemies) enemy.update(dt);
    this.enemyGrid.rebuild(this.enemies);
    for (const orb of this.xpOrbs) orb.update(dt);
    this.updateEffects(dt);
    this.cleanupLists();
  }

  resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  handleGlobalInput() {
    if (!this.input.hasGamepad || this.state === 'playing' || this.state === 'loading') setMenuCursor(null);
    if (this.state === 'story') {
      handleStoryGamepad(this.input);
      return;
    }
    if (this.state === 'levelup') {
      handleGamepadMenu(this.input, this.hud.levelUp, null, true);
      return;
    }
    if (this.state === 'result') {
      handleGamepadMenu(this.input, this.hud.result);
      return;
    }
    if (this.state === 'paused' && this.input.actionPressed('restart')) {
      window.location.reload();
      return;
    }
    if (this.state === 'paused') handleGamepadMenu(this.input, this.hud.pause);
    if (DEBUG_ENABLED && this.input.pressed(DEBUG_KEY)) this.devVisible = !this.devVisible;
    if (this.state === 'tutorial') {
      handleGamepadMenu(this.input, this.hud.tutorial.overlay, () => this.hud.skipTutorial());
      if (this.input.pressed('Escape')) this.hud.skipTutorial();
      return;
    }
    if (this.input.actionPressed('pause') || (this.state === 'paused' && this.input.actionPressed('cancel'))) {
      this.playSfx('buttonCancel', { volume: 0.75 });
      if (this.state === 'playing') {
        this.state = 'paused';
        this.settleCamera();
      } else if (this.state === 'paused') {
        this.state = 'playing';
      }
    }
  }

  updateSpawnPause(dt) {
    this.spawnPauseTimer = Math.max(0, this.spawnPauseTimer - dt);
    this.eggSpawnPauseTimer = Math.max(0, this.eggSpawnPauseTimer - dt);
    this.enemySpawnPauseTimer = Math.max(0, this.enemySpawnPauseTimer - dt);
    tickRefillLimiter(this.refillLimiter, Config.map.refillLimit, dt, this.pacingState?.phase);
    this.eggsDestroyed = Math.max(0, this.eggsDestroyed - Config.map.hatchDestroyReliefFade * dt);
  }

  canSpawnEgg() {
    if (this.eggSpawnPauseTimer > 0) return false;
    const phaseCap = this.nextStageBeat > 0
      ? Config.map.stageBeats[this.nextStageBeat - 1].eggCap
      : Config.map.initialEggCap;
    if (this.eggs.length < Math.min(Config.map.eggMax, phaseCap)) return true;
    if (this.eggs.length < Config.map.eggMax) return false;
    this.eggSpawnPauseTimer = Config.map.spawnCapPauseSeconds;
    this.spawnPauseTimer = Math.max(this.spawnPauseTimer, this.eggSpawnPauseTimer);
    return false;
  }

  canSpawnEnemy() {
    if (this.enemySpawnPauseTimer > 0) return false;
    const phaseCap = this.nextStageBeat > 0
      ? Config.map.stageBeats[this.nextStageBeat - 1].enemyCap
      : Config.map.initialEnemyCap;
    if (this.enemies.length < Math.min(Config.map.enemyMax, phaseCap)) return true;
    if (this.enemies.length < Config.map.enemyMax) return false;
    this.enemySpawnPauseTimer = Config.map.spawnCapPauseSeconds;
    this.spawnPauseTimer = Math.max(this.spawnPauseTimer, this.enemySpawnPauseTimer);
    return false;
  }

  // ignoreCap: eggs a boss lays itself (the pursuer) appear even when the field is full.
  spawnEgg(position, isMother = false, { ignoreCap = false } = {}) {
    if (!isMother && !ignoreCap && !this.canSpawnEgg()) return null;
    const egg = new Egg(this, position, isMother);
    if (!isMother && this.mimicEggsActive && !egg.aquatic && Math.random() < Config.egg.mimic.chance) egg.isMimic = true;
    this.scene.add(egg.object);
    if (isMother) {
      this.bossEggs.push(egg);
      this.motherEgg ??= egg;
    } else this.eggs.push(egg);
    return egg;
  }

  spawnMotherEgg() {
    if (this.motherSpawned) return;
    this.motherSpawned = true;
    // A boss that lives in the water (the floodgate mother) is placed off the shore, where fish form can reach it.
    const wantsWater = this.isWaterStage && getBossType(this.stage.boss).prefersWater;
    let best = null;
    let bestDistance = -Infinity;
    // 2026-11-16: on a water map, a boss that does not live in the water (chapter 5's thirst mother) stands on land, so that the
    // player can step out of the water and dodge its shockwave in bird form (in the water a transform gives fish form).
    const wantsLand = this.isWaterStage && !wantsWater;
    for (let i = 0; i < (wantsWater || wantsLand ? 80 : 20); i++) {
      const point = randomPointInCircle(Config.map.radius - 8, Config.map.radius * 0.58);
      if (this.isBlockedByBuilding(point, 3)) continue;
      if (wantsWater && this.isWaterStageLand(point, Config.boss.floodgateMother.shoreMargin)) continue;
      if (wantsLand && !this.isWaterStageLand(point, 0.6)) continue;
      const distance = horizontalDistanceSq(point, this.player.position);
      if (distance > bestDistance) { best = point; bestDistance = distance; }
    }
    const position = best ?? randomPointInCircle(Config.map.radius - 8, Config.map.radius * 0.58);
    const bossType = getBossType(this.stage.boss);
    if (bossType.id === 'whiteLotusCore') {
      this.spawnWhiteLotus(position);
    } else if (bossType.spawnCount > 1) {
      this.spawnSwarmMother(position, bossType.spawnCount);
    } else {
      const mother = this.spawnEgg(position, true);
      mother.maxHp *= this.motherHpScale;
      mother.hp = mother.maxHp;
    }
    this.spawnBurstEffect(this.motherEgg?.position ?? position, 7, 0xff8b52);
    if (Config.audio.newSfx) this.playSfx('bossWarning', { volume: 0.9 });
    if (Config.audio.cueVoices) this.playVoice('bossAppear', { volume: 0.9 });
    if (bossType.id === 'whiteLotusCore') this.showMessage(`白蓮の核が現れた。6枚の花弁が、これまでの新種を産む
花弁を${Config.boss.whiteLotusCore.openAfterPetals}枚壊すと核が開く`, 3.8, MessagePriority.important);
    else if (bossType.spawnCount > 1) this.showMessage(`\u7fa4\u308c\u306e\u6bcd\u304c\u73fe\u308c\u305f\u3002\u5149\u306e\u7cf8\u3067\u3064\u306a\u304c\u3063\u305f\u4e09\u3064\u5b50\n1\u4f53\u3060\u3051\u5012\u3057\u3066\u3082\u3001${Config.boss.swarmMother.reviveSeconds}\u79d2\u4ee5\u5185\u306b\u6b8b\u308a\u3092\u5012\u3055\u306a\u3044\u3068\u8d77\u304d\u4e0a\u304c\u308b`, 3.6, MessagePriority.important);
    else this.showMessage('\u30dc\u30b9\u51fa\u73fe', undefined, MessagePriority.important);
  }

  spawnEnemyFromEgg(egg) {
    if (!this.canSpawnEnemy()) return null;
    if (!takeRefillToken(this.refillLimiter, Config.map.refillLimit)) {
      this.refillStats.blocked += 1;
      return null;
    }
    // B2-1: a soft crack when an egg hatches close enough to be on screen (not for the many eggs far away).
    if (Config.audio.newSfx && horizontalDistanceSq(egg.position, this.player.position) < Config.audio.eggHatchSfxRange ** 2) {
      this.playSfx('eggHatch', { volume: 0.5, cooldown: 0.6 });
    }
    if (egg.aquatic) return this.spawnEnemy(Math.random() < 0.5 ? 'dragonflyLarva' : 'tadpole', egg.position, egg);
    const roll = Math.random();
    let type = 'chaser';
    if (this.elapsed >= 180) {
      const sniperChance = this.elapsed >= 210 ? 0.16 : 0.09;
      type = roll < sniperChance ? 'sniper' : roll < 0.38 ? 'shooter' : roll < 0.52 ? 'spawner' : roll < 0.65 ? 'guardian' : 'chaser';
    } else if (this.elapsed >= 150) {
      type = roll < 0.32 ? 'shooter' : roll < 0.48 ? 'spawner' : roll < 0.62 ? 'guardian' : 'chaser';
    } else if (this.elapsed >= 70) {
      type = roll < 0.18 ? 'spawner' : roll < 0.38 ? 'shooter' : roll < 0.48 ? 'guardian' : 'chaser';
    } else if (this.elapsed >= 35 && roll < 0.22) {
      type = 'shooter';
    }
    if (this.shouldHatchFootprint()) type = 'footprint';
    else if (this.shouldHatchCrier()) type = 'crier';
    else if (this.shouldHatchHand()) type = 'hand';
    else if (this.shouldHatchRootsucker(egg)) type = 'rootsucker';
    else if (this.shouldHatchSplitshell()) type = 'splitshell';
    else if (this.shouldHatchSwarmbirds()) return this.hatchSwarmFlock(egg);
    else if (type === 'chaser' && this.canSpawnVine() && Math.random() < this.vineConfig.spawnChance) type = 'vine';
    const enemy = this.spawnEnemy(type, egg.position, egg);
    // 割れて出た半分は数えないので、卵から孵ったときだけ（spawnEnemy ではなくここで）
    if (enemy?.type === 'splitshell') this.onSplitshellSpawned();
    return enemy;
  }

  // A35: ボスが出ている間は、同時に予告・発射する狙撃手を Config.enemy.sniper.maxFiringDuringBoss 体までにする。
  // 撃てなかった狙撃手は fireTimer が 0 のまま待ち、前の 1 体が撃ち終わると次が撃つ。
  sniperMayFire(sniper) {
    const limit = Config.enemy.sniper.maxFiringDuringBoss;
    if (!limit || !this.motherSpawned || !this.bossEggs.some((egg) => !egg.dead)) return true;
    let firing = 0;
    for (const enemy of this.enemies) {
      if (enemy !== sniper && !enemy.dead && enemy.type === 'sniper' && enemy.beamState !== 'idle') firing++;
    }
    return firing < limit;
  }

  canSpawnVine() {
    if (!this.vinesActive || this.elapsed < this.vineConfig.introAt) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'vine') alive++;
    return alive < vineAliveCap(this.vineConfig, this.elapsed);
  }

  // ignoreCap: enemies a boss sends itself (the floodgate mother's tadpole lines) appear even when the field is full.
  spawnEnemy(type, position, homeEgg = null, { ignoreCap = false } = {}) {
    if (!ignoreCap && !this.canSpawnEnemy()) return null;
    if (type === 'sniper') {
      const maxSnipers = this.elapsed >= 210
        ? Config.enemy.sniper.maxAliveDuringRush
        : Config.enemy.sniper.maxAliveBeforeRush;
      let aliveSnipers = 0;
      for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'sniper') aliveSnipers++;
      if (aliveSnipers >= maxSnipers) type = 'shooter';
    }
    const offset = randomPointInCircle(2.1, 0.7).add(position);
    const enemy = new Enemy(this, type, offset, homeEgg);
    if (type === 'vine') this.vineStats.spawned += 1;
    this.scene.add(enemy.object);
    this.enemies.push(enemy);
    this.spawnDust(offset, this.isWaterPosition(offset) ? 0x70d9e8 : type === 'spawner' ? 0xffe36a : 0x82ffaa);
    if (type === 'footprint') this.onFootprintSpawned();
    if (type === 'crier') this.onCrierSpawned();
    if (type === 'hand') this.onHandSpawned();
    if (type === 'rootsucker') this.onRootsuckerSpawned();
    return enemy;
  }

  shouldHatchFootprint() {
    const cfg = Config.enemy.footprint;
    if (!this.footprintsActive || this.elapsed < cfg.fromElapsed || Math.random() >= cfg.chance) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'footprint') alive++;
    return alive < cfg.maxAlive;
  }

  onFootprintSpawned() {
    this.footprintStats.spawned += 1;
    if (this.footprintHintShown) return;
    this.footprintHintShown = true;
    this.showMessage('足跡が孵った。あなたの通った道を遅れてなぞってくる\n同じ所を回らず、鳥で飛べば道が途切れる', 3.6, MessagePriority.important);
  }

  shouldHatchCrier() {
    const cfg = Config.enemy.crier;
    if (!this.criersActive || this.elapsed < cfg.fromElapsed || Math.random() >= cfg.chance) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'crier') alive++;
    return alive < cfg.maxAlive;
  }

  onCrierSpawned() {
    this.crierStats.spawned += 1;
    if (this.crierHintShown) return;
    this.crierHintShown = true;
    this.showMessage('鳴きが孵った。膨らんで鳴くと、周りの卵が早く孵る\n鳥形態の急降下なら一撃で潰せる', 3.6, MessagePriority.important);
  }

  // 鳴く前の予兆。体が膨らむのに合わせて、足元に届く範囲の輪を出す。
  onCrierSwell(crier) {
    const cfg = Config.enemy.crier;
    if (cfg.fixedSwellRing) this.spawnWarningRing(crier.position, cfg.cryRadius, CRIER_RING_COLOR, cfg.swellRingOpacity, cfg.swellSeconds, cfg.swellRingWidth);
    else this.spawnRingEffect(crier.position, cfg.cryRadius, CRIER_RING_COLOR, 0.32, cfg.swellSeconds);
  }

  // 鳴き声: 範囲内の卵（ボスは除く）の孵化を早め、若い卵は育てる。
  onCrierCry(crier) {
    const cfg = Config.enemy.crier;
    const radiusSq = cfg.cryRadius * cfg.cryRadius;
    let hurried = 0;
    for (const egg of this.eggs) {
      if (egg.dead || egg.isMother || horizontalDistanceSq(crier.position, egg.position) > radiusSq) continue;
      if (egg.mature) egg.hatchTimer -= cfg.hatchAdvanceSeconds;
      else egg.age += cfg.maturityAdvanceSeconds;
      this.spawnHitSpark(egg.position, CRIER_RING_COLOR);
      hurried++;
    }
    this.hatchEggsByCry(crier);
    this.crierStats.cries += 1;
    this.crierStats.eggsHurried += hurried;
    this.spawnRingEffect(crier.position, cfg.cryRadius, CRIER_RING_COLOR, 0.78, 0.5);
    this.spawnRingEffect(crier.position, cfg.cryRadius * 0.5, 0xffffff, 0.5, 0.34);
    const distanceSq = horizontalDistanceSq(crier.position, this.player.position);
    if (distanceSq < 40 * 40) {
      if (Config.audio.newSfx) this.playSfx('crierCry', { volume: 0.55, cooldown: 0.6 });
      else this.playSfx('motherRelease', { volume: 0.32, cooldown: 0.6 });
    }
  }

  // A52: the cry hatches an egg on the spot, past the phase's enemy cap (see pickCryHatchEggs for the limits).
  hatchEggsByCry(crier) {
    if (this.enemySpawnPauseTimer > 0) return;
    const eggs = pickCryHatchEggs({
      eggs: this.eggs, enemies: this.enemies, crierPosition: crier.position, playerPosition: this.player.position,
      cfg: Config.enemy.crier, enemyMax: Config.map.enemyMax
    });
    for (const egg of eggs) {
      const enemy = this.spawnEnemy(egg.aquatic ? 'tadpole' : 'chaser', egg.position, egg, { ignoreCap: true });
      enemy.calledByCrier = true;
      egg.hatchTimer = randRange(Config.egg.hatchMin, Config.egg.hatchMax);
      this.spawnRingEffect(egg.position, 2.2, CRIER_RING_COLOR, 0.9, 0.45);
      if (Config.audio.newSfx) this.playSfx('eggHatch', { volume: 0.5, cooldown: 0.6 });
      this.crierStats.eggsHatched += 1;
    }
  }

  shouldHatchHand() {
    const cfg = Config.enemy.hand;
    if (!this.handsActive || this.elapsed < cfg.fromElapsed || Math.random() >= cfg.chance) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'hand') alive++;
    return alive < cfg.maxAlive;
  }

  onHandSpawned() {
    this.handStats.spawned += 1;
    if (this.handHintShown) return;
    this.handHintShown = true;
    this.showMessage('手が孵った。近づくと腕を伸ばして掴みかかる\n掴まれたら、鳥形態に変身すれば振りほどける', 3.6, MessagePriority.important);
  }

  // 腕を伸ばしはじめた（予兆）。足元に届く範囲の輪を出す。
  onHandWindup(hand) {
    this.handStats.windups += 1;
    this.spawnRingEffect(hand.position, Config.enemy.hand.reach, HAND_RING_COLOR, 0.34, Config.enemy.hand.windupSeconds);
  }

  onHandMiss() {
    this.handStats.misses += 1;
  }

  onPlayerGrabbed(hand) {
    this.handStats.grabs += 1;
    this.handGrabStartedAt = this.elapsed;
    this.spawnRingEffect(this.player.position, 1.6, HAND_RING_COLOR, 0.8, 0.4);
    this.shake = Math.max(this.shake, 0.25);
    if (Config.audio.newSfx) this.playSfx('handGrab', { volume: 0.8, cooldown: 0.3 });
    this.showMessage(this.player.mp > 5 ? '掴まれた！ 変身で振りほどける' : '掴まれた！ MPが足りない', 1.8, MessagePriority.warning);
  }

  onPlayerReleased(hand, reason) {
    if (reason === 'shaken') this.handStats.shaken += 1;
    else if (reason === 'timeout') this.handStats.timeouts += 1;
    else this.handStats.freed += 1;
    this.handStats.heldSeconds += Math.max(0, this.elapsed - (this.handGrabStartedAt ?? this.elapsed));
    if (reason === 'shaken') {
      this.spawnParticleBurst(this.player.position, 24, HAND_RING_COLOR, 3.2, 0.45, 0.5);
      this.playSfx('enemyDie', { volume: 0.4, cooldown: 0.2 });
    }
  }

  shouldHatchRootsucker(egg) {
    const cfg = Config.enemy.rootsucker;
    if (!this.rootsuckersActive || this.elapsed < cfg.fromElapsed) return false;
    if (!canHatchRootsuckerAt(egg?.position, this.player?.position, cfg.hatchNearPlayer)) return false;
    if (Math.random() >= (cfg.hatchNearPlayer > 0 ? cfg.nearChance : cfg.chance)) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'rootsucker') alive++;
    return alive < cfg.maxAlive;
  }

  onRootsuckerSpawned() {
    this.rootsuckerStats.spawned += 1;
    if (this.rootsuckerHintShown) return;
    this.rootsuckerHintShown = true;
    this.showMessage('吸水根が孵った。根を張ると、周りの地面が乾いていく\n乾いた円の中では、人間形態でもMPが回復しない', 3.6, MessagePriority.important);
  }

  shouldHatchSplitshell() {
    const cfg = Config.enemy.splitshell;
    if (!this.splitshellsActive || this.elapsed < cfg.fromElapsed || Math.random() >= cfg.chance) return false;
    let alive = 0;
    for (const enemy of this.enemies) if (!enemy.dead && enemy.type === 'splitshell' && !enemy.splitHalf) alive++;
    return alive < cfg.maxAlive;
  }

  onSplitshellSpawned() {
    this.splitshellStats.spawned += 1;
    if (this.splitshellHintShown) return;
    this.splitshellHintShown = true;
    this.showMessage('割れ殻が孵った。バースト技で倒すと二つに割れる\n普通の射撃で倒せば割れない', 3.6, MessagePriority.important);
  }

  shouldHatchSwarmbirds() {
    const cfg = Config.enemy.swarmbird;
    if (!this.swarmbirdsActive || this.elapsed < cfg.fromElapsed || Math.random() >= cfg.chance) return false;
    return this.swarmFlocks.length < cfg.maxFlocks;
  }

  // 卵1つから群れ（flockSize 羽）が孵る。1羽目は普通に数え、残りは敵の上限を超えても出す（群れが欠けないように）。
  // 群れの回る角度は、孵った位置の方角から始める。
  hatchSwarmFlock(egg) {
    const cfg = Config.enemy.swarmbird;
    const flock = { angle: angleToXZ(this.player.position, egg.position), birds: [] };
    for (let i = 0; i < cfg.flockSize; i++) {
      const bird = this.spawnEnemy('swarmbird', egg.position, i === 0 ? egg : null, { ignoreCap: i > 0 });
      if (!bird) break;
      bird.swarm.flock = flock;
      bird.swarm.slot = i;
      bird.swarm.height = 1;
      flock.birds.push(bird);
    }
    if (!flock.birds.length) return null;
    this.swarmFlocks.push(flock);
    this.swarmbirdStats.flocks += 1;
    this.swarmbirdStats.birds += flock.birds.length;
    if (!this.swarmbirdHintShown) {
      this.swarmbirdHintShown = true;
      this.showMessage('群れ鳥が孵った。鳥形態になると、群れで襲ってくる\n人間形態で撃ち落とすか、バーストで一掃する', 3.6, MessagePriority.important);
    }
    return flock.birds[0];
  }

  // 群れの角度を進め、全滅した群れを外す。
  updateSwarmFlocks(dt) {
    const turn = Config.enemy.swarmbird.orbitTurnSpeed * dt;
    this.swarmFlocks = this.swarmFlocks.filter((flock) => {
      flock.angle += turn;
      return flock.birds.some((bird) => !bird.dead);
    });
  }

  // 群れ鳥が鳥形態のプレイヤーに気づいた（1羽ごと、気づくたびに呼ばれる）
  onSwarmbirdHunt() {
    this.swarmbirdStats.hunts += 1;
    // Called once per bird of the flock: the cooldown makes it one cry for the flock (B2-1, 2026-11-24).
    if (Config.audio.newSfx) this.playSfx('swarmbirdAlert', { volume: 0.7, cooldown: 2.5 });
    if (this.swarmbirdHuntHintShown) return;
    this.swarmbirdHuntHintShown = true;
    this.showMessage('群れ鳥が気づいた。人間形態に戻れば離れていく', 2.6, MessagePriority.important);
  }

  // バーストを撃った瞬間、半径 burstClearRange の中の群れ鳥を一掃する（キャラのバーストの形は問わない）。
  clearSwarmbirdsByBurst(center) {
    const range = Config.enemy.swarmbird.burstClearRange ?? 0;
    if (!(range > 0)) return 0;
    let cleared = 0;
    for (const flock of this.swarmFlocks) {
      for (const bird of flock.birds) {
        if (bird.dead || horizontalDistanceSq(bird.position, center) > range * range) continue;
        bird.takeDamage(bird.hp + 1, center, true, false);
        if (bird.dead) cleared += 1;
      }
    }
    if (!cleared) return 0;
    this.swarmbirdStats.burstKills += cleared;
    if (!this.swarmbirdBurstHintShown) {
      this.swarmbirdBurstHintShown = true;
      this.showMessage('バーストで群れ鳥を一掃した', 2, MessagePriority.important);
    }
    return cleared;
  }

  // 実際に減った HP（無敵時間や防護膜で防いだ分は数えない）
  onSwarmbirdHit(damage) {
    if (!(damage > 0)) return;
    this.swarmbirdStats.hits += 1;
    this.swarmbirdStats.damage += damage;
  }

  // バースト技で倒された割れ殻（割れる前のもの）が、左右に半分ずつ飛び散る。敵の上限を超えても出す。
  onSplitshellBurst(shell) {
    const cfg = Config.enemy.splitshell;
    this.splitshellStats.splits += 1;
    if (Config.audio.newSfx) this.playSfx('shellCrack', { volume: 0.9, cooldown: 0.08 });
    const away = angleToXZ(this.player.position, shell.position);
    for (let i = 0; i < cfg.splitCount; i++) {
      const half = this.spawnEnemy('splitshell', shell.position, null, { ignoreCap: true });
      if (!half) continue;
      half.makeSplitHalf();
      const angle = away + (i - (cfg.splitCount - 1) / 2) * 1.4;
      half.position.copy(shell.position);
      half.knock.set(Math.sin(angle) * cfg.halfSpread * 6, 0, Math.cos(angle) * cfg.halfSpread * 6);
      this.splitshellStats.halves += 1;
    }
    this.spawnParticleBurst(shell.position, 18, SPLITSHELL_SHARD_COLOR, 2.2, 0.4, 0.7);
    if (this.splitHintShown) return;
    this.splitHintShown = true;
    this.showMessage('割れ殻が二つに割れた。割れたほうは普通の射撃で倒す', 2.6, MessagePriority.important);
  }

  onRootsuckerRooted(rootsucker) {
    this.rootsuckerStats.rooted += 1;
    const cfg = Config.enemy.rootsucker;
    this.spawnRingEffect(rootsucker.position, cfg.dryRadiusStart, ROOTSUCKER_RING_COLOR, 0.8, 0.5);
    this.spawnDust(rootsucker.position, 0xb98a4f);
    if (Config.audio.newSfx && horizontalDistanceSq(rootsucker.position, this.player.position) < 40 * 40) {
      this.playSfx('rootDry', { volume: 0.6, cooldown: 0.5 });
    }
  }

  // 吸水根の乾いた円のどれかの中か。人間形態の MP 回復を止めるのに使う（Player.updateFormResources）。
  isOnDryGround(position) {
    if (!this.rootsuckersActive) return false;
    for (const enemy of this.enemies) {
      if (enemy.type === 'rootsucker' && enemy.coversDryGround(position)) return true;
    }
    return false;
  }

  // 乾いた地面で MP が止まっている時間を数え、初めて止まったときに一言出す。
  updateDryGround(dt) {
    const player = this.player;
    if (!player.onDryGround || player.form !== 'human' || player.mp >= player.maxMp) return;
    this.rootsuckerStats.drySeconds += dt;
    this.rootsuckerStats.dryMpLost += player.humanRegenMp * (1 - Config.enemy.rootsucker.dryRegenScale) * dt;
    if (this.dryGroundHintShown) return;
    this.dryGroundHintShown = true;
    this.showMessage('乾いた地面ではMPが回復しない', 2.2);
  }

  // 足跡がなぞる道を記録する。足跡が場にいるあいだは、その道をプレイヤーの足元に薄い印で残す。
  updatePlayerTrail(dt) {
    const cfg = Config.enemy.footprint;
    const player = this.player;
    const grounded = player.form !== 'bird' && !player.dead;
    this.playerTrail.record(this.elapsed, player.position.x, player.position.z, grounded);
    if (!cfg.showTrail || !grounded) return;
    this.trailMarkTimer -= dt;
    if (this.trailMarkTimer > 0) return;
    const delays = this.trailMarkDelays ??= [];
    delays.length = 0;
    for (const enemy of this.enemies) {
      if (!enemy.dead && enemy.type === 'footprint') delays.push(enemy.footprint?.delay ?? cfg.delaySeconds);
    }
    if (!delays.length) return;
    this.trailMarkTimer = cfg.trailMarkInterval;
    this.spawnTrailMark(player.position, trailMarkLifetime(cfg, delays));
  }

  spawnTrailMark(position, seconds) {
    this.trailMarkGeometry ??= new THREE.CircleGeometry(0.26, 10);
    const material = new THREE.MeshBasicMaterial({
      color: 0xa9c2dc, transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false
    });
    const mark = new THREE.Mesh(this.trailMarkGeometry, material);
    mark.rotation.x = -Math.PI / 2;
    mark.scale.set(0.75, 1.15, 1);
    mark.position.set(position.x, 0.04, position.z);
    mark.renderOrder = 2;
    this.scene.add(mark);
    this.effects.push({
      object: mark,
      life: seconds,
      duration: seconds,
      dispose: false,
      update(effect, dt) {
        effect.life -= dt;
        material.opacity = 0.42 * Math.max(0, effect.life / effect.duration);
        if (effect.life <= 0) material.dispose();
      }
    });
  }

  ensureEggsExist() {
    if (this.eggs.length > 0 || this.motherEgg && !this.motherEgg.dead) return;
    const position = this.findEggSpawnPosition(this.player.position, 16, 28) ?? randomPointInCircle(Config.map.radius - 9, 18);
    const egg = this.spawnEgg(position);
    if (egg) this.spawnEnemy(egg.aquatic ? 'tadpole' : 'spawner', position, egg);
  }

  pickLowEggDensityPoint(from) {
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < 10; i++) {
      const point = randomPointInCircle(Config.map.radius - 5, Config.map.safeRadius + 6);
      if (this.isBlockedByBuilding(point, 1.4)) continue;
      const score = horizontalDistanceSq(point, from) * 0.01 - this.countEggsNear(point, 18) * 24;
      if (score > bestScore) { best = point; bestScore = score; }
    }
    return best ?? randomPointInCircle(Config.map.radius - 6, Config.map.safeRadius + 5);
  }

  countEggsNear(position, radius) {
    const radiusSq = radius * radius;
    let count = 0;
    for (const egg of this.eggs) if (!egg.dead && horizontalDistanceSq(position, egg.position) <= radiusSq) count++;
    return count;
  }

  findEggSpawnPosition(origin, minDistance, maxDistance) {
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * TAU;
      const distance = randRange(minDistance, maxDistance);
      const point = new THREE.Vector3(origin.x + Math.sin(angle) * distance, 0, origin.z + Math.cos(angle) * distance);
      if (Math.hypot(point.x, point.z) > Config.map.radius - 5) continue;
      if (this.isBlockedByBuilding(point, 1.5) || this.countEggsNear(point, Config.egg.spacing) > 0) continue;
      return point;
    }
    return null;
  }

  spawnChildEgg(parentPosition) {
    if (!this.canSpawnEgg()) return null;
    const position = this.findEggSpawnPosition(parentPosition, Config.egg.childMinDistance, Config.egg.childMaxDistance);
    return position ? this.spawnEgg(position) : null;
  }

  getHatchRateScale() {
    const progress = clamp(this.elapsed / Config.map.playSeconds, 0, 1);
    const pressure = Math.max(0, this.eggs.length - Config.map.hatchPressureEggs);
    const pressureAcceleration = pressure * Config.map.hatchAcceleration / Math.max(1, Config.map.eggMax - Config.map.hatchPressureEggs);
    const timeAcceleration = Math.pow(progress, Config.map.hatchLateCurve) * Config.map.hatchAcceleration;
    const relief = clamp(this.eggsDestroyed / Config.map.hatchDestroyReliefEggs, 0, 1) * Config.map.hatchDestroyMaxSlow;
    const minimumScale = Config.map.hatchMinAccelerationScale
      + (Config.map.hatchLateMinAccelerationScale - Config.map.hatchMinAccelerationScale) * progress;
    return Config.map.hatchRateMultiplier * Math.max(minimumScale, 1 + timeAcceleration + pressureAcceleration - relief)
      * this.pacingState.hatchScale;
  }

  findEggsInRadius(position, radius, includeMother = false) {
    this.scratchEggs.length = 0;
    const radiusSq = radius * radius;
    for (const egg of this.eggs) if (!egg.dead && !egg.aquatic && horizontalDistanceSq(position, egg.position) <= radiusSq) this.scratchEggs.push(egg);
    if (includeMother) {
      for (const mother of this.getBossTargets()) if (horizontalDistanceSq(position, mother.position) <= radiusSq) this.scratchEggs.push(mother);
    }
    return this.scratchEggs;
  }

  // Boss bodies that can be hit and targeted: the swarm mother's fallen sisters are left out until they stand up.
  getBossTargets() {
    return this.bossEggs.filter((mother) => !mother.dead && !mother.swarmDown && lotusTargetable(mother));
  }

  // The boss bar: the swarm mother's three sisters share one bar (a fallen sister counts as empty).
  getBossHpRatio() {
    let hp = 0;
    let maxHp = 0;
    for (const mother of this.bossEggs) {
      maxHp += mother.maxHp;
      if (!mother.dead) hp += Math.max(0, mother.hp);
    }
    return maxHp > 0 ? hp / maxHp : 0;
  }

  // 第1章のポンプを置くか（Config.visuals.chapterPump、URL の ?pump=0 で置かない）
  get chapterPumpEnabled() {
    const fromUrl = new URLSearchParams(window.location.search).get('pump');
    return fromUrl === null ? Boolean(Config.visuals.chapterPump) : fromUrl !== '0';
  }

  async loadChapterPump() {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(CHAPTER_PUMP.url);
      const pump = gltf.scene;
      pump.name = 'ChapterPump';
      pump.position.set(CHAPTER_PUMP.x, 0, CHAPTER_PUMP.z);
      pump.rotation.y = CHAPTER_PUMP.rotation;
      pump.scale.setScalar(CHAPTER_PUMP.scale);
      pump.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = Config.performance.enableShadows;
        child.receiveShadow = true;
      });
      this.pumpRotor = pump.getObjectByName('PumpRotor') ?? null;
      const glow = pump.getObjectByName('PumpGlow');
      this.pumpGlowMaterial = glow?.material ?? null;
      this.scene.add(pump);
      this.chapterPump = pump;
    } catch (error) {
      console.warn('Failed to load the chapter 1 pump.', error);
    }
  }

  // ポンプは回り続けている（はずみ車と水の窓の光）。戦闘中でなくても回す。
  updateChapterPump(dt) {
    if (!this.chapterPump) return;
    if (this.pumpRotor) this.pumpRotor.rotation.x += dt * CHAPTER_PUMP.rotorSpeed;
    if (this.pumpGlowMaterial) {
      this.pumpPhase = (this.pumpPhase ?? 0) + dt * CHAPTER_PUMP.glowPulseHz * Math.PI * 2;
      this.pumpGlowMaterial.emissiveIntensity = 1.6 + Math.sin(this.pumpPhase) * 0.6;
    }
  }

  // Tripo の新種・ボスの体を使うか（Config.visuals.tripoEnemyModels、URL の ?tripoEnemies=0 で仮の体と比べられる）
  get tripoEnemyModelsEnabled() {
    if (this._tripoEnemyModels === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('tripoEnemies');
      this._tripoEnemyModels = fromUrl === null ? Boolean(Config.visuals.tripoEnemyModels) : fromUrl !== '0';
    }
    return this._tripoEnemyModels;
  }

  gameplayModelHeight(key) {
    return GAMEPLAY_MODELS[key]?.height ?? 0;
  }

  get feelEnabled() {
    if (this._feelEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('feel');
      this._feelEnabled = fromUrl === null ? Boolean(Config.feel?.enabled) : fromUrl !== '0';
    }
    return this._feelEnabled;
  }

  // A4: kill shards, XP pull and the XP bar (Config.feedbackFx, ?feedbackFx=0 turns them off).
  get feedbackFxEnabled() {
    if (this._feedbackFxEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('feedbackFx');
      this._feedbackFxEnabled = fromUrl === null ? Boolean(Config.feedbackFx?.enabled) : fromUrl !== '0';
    }
    return this._feedbackFxEnabled;
  }

  // A4: a few dark shell chips (and one or two red ones) fly out and bounce when an enemy dies.
  spawnKillShards(position, type) {
    const cfg = Config.feedbackFx.shards;
    let active = 0;
    for (const effect of this.effects) if (effect.shards) active += 1;
    if (active >= cfg.maxActive) return;
    if (!this.shardGeometry) {
      this.shardGeometry = new THREE.TetrahedronGeometry(1, 0);
      this.shardMaterials = [
        new THREE.MeshBasicMaterial({ color: 0x3a3536 }),
        new THREE.MeshBasicMaterial({ color: 0x6b6262 }),
        new THREE.MeshBasicMaterial({ color: 0xff5a46, toneMapped: false })
      ];
    }
    const big = type === 'spawner' || type === 'shadow' || type === 'guardian';
    const count = big ? cfg.bigCount : cfg.count;
    const size = cfg.size * (big ? 1.35 : 1);
    const group = new THREE.Group();
    group.position.set(position.x, 0, position.z);
    const pieces = [];
    for (let i = 0; i < count; i++) {
      const material = this.shardMaterials[i % 3 === 2 ? 2 : i % 2];
      const mesh = new THREE.Mesh(this.shardGeometry, material);
      const angle = (i / count) * TAU + randRange(-0.4, 0.4);
      const out = randRange(0.45, 1) * cfg.speed;
      mesh.position.set(0, randRange(0.5, 1.1), 0);
      mesh.rotation.set(Math.random() * TAU, Math.random() * TAU, 0);
      mesh.scale.setScalar(size * randRange(0.7, 1.2));
      mesh.renderOrder = 7;
      group.add(mesh);
      pieces.push({ mesh, base: mesh.scale.x, vx: Math.sin(angle) * out, vz: Math.cos(angle) * out, vy: randRange(0.5, 1) * cfg.lift, spin: randRange(6, 14) });
    }
    this.scene.add(group);
    this.effects.push({
      object: group,
      shards: true,
      dispose: false, // geometry and materials are shared
      life: cfg.life,
      duration: cfg.life,
      update(effect, dt) {
        effect.life -= dt;
        const scale = shardScale(clamp(1 - effect.life / effect.duration, 0, 1), cfg.fadeFrom);
        for (const p of pieces) {
          p.vy -= 16 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          if (p.mesh.position.y < 0.08) {
            p.mesh.position.y = 0.08;
            p.vy = Math.abs(p.vy) * 0.35;
            p.vx *= 0.55;
            p.vz *= 0.55;
            p.spin *= 0.5;
          }
          p.mesh.rotation.x += p.spin * dt;
          p.mesh.rotation.y += p.spin * 0.7 * dt;
          p.mesh.scale.setScalar(Math.max(0.0001, p.base * scale));
        }
      }
    });
  }

  // A3: a short hit stop and a small shake for kills, egg breaks and hits on the player (Config.feel).
  feelHit(kind) {
    if (!this.feelEnabled || this.state !== 'playing') return;
    const feel = Config.feel;
    const shake = (feel.shake[kind] ?? 0) * (feel.shake.scale ?? 1);
    if (shake > 0) this.shake = Math.max(this.shake, shake);
    const stop = feel.hitStop[kind] ?? 0;
    if (stop <= 0) return;
    if (kind !== 'playerHit' && this.elapsed - this.lastHitStopAt < feel.hitStop.minGap) return;
    this.lastHitStopAt = this.elapsed;
    this.hitStopTimer = Math.min(feel.hitStop.maxSeconds, Math.max(this.hitStopTimer, stop));
  }

  onPlayerHurt() {
    if (!this.feelEnabled) {
      this.shake = Math.max(this.shake, 0.18);
      return;
    }
    if (Config.feel.damageEdge.enabled) this.damageEdgeTimer = Config.feel.damageEdge.seconds;
    this.feelHit('playerHit');
  }

  onEggDestroyed(egg, source) {
    this.scene.remove(egg.object);
    egg.dispose();
    if (egg.isMother) {
      this.playSfx('eggBreak', { volume: 0.9 });
      if (Config.audio.bossDownVoice) this.playVoice('bossDown', { volume: 0.95 });
      this.spawnBurstEffect(egg.position, 9, 0xffd56b);
      this.finish(true, `${getBossName(this.stage)}を破壊しました`);
      return;
    }
    this.eggsDestroyed += 1;
    recordEggBreak(this.runStats);
    this.feelHit('eggBreak');
    this.playSfx('eggBreak', { volume: 0.68, cooldown: 0.05 });
    this.spawnXp(egg.position, Config.egg.xp);
    if (source !== 'mimicBurst') this.spawnRandomPickup(egg.position, 'egg');
    this.player.addBurst(Config.player.burstGainEgg);
    if (source === 'birdDive' || source === 'fishBite') this.player.hp = clamp(this.player.hp + this.player.maxHp * Config.egg.healOnBreakRatio * this.player.eggHealScale, 0, this.player.maxHp);
  }

  spawnProjectile(origin, target, spec) {
    const projectile = this.projectilePool.acquire();
    projectile.setMaterial(spec.kind === 'eggSpecial' ? this.specialProjectileMaterial : this.playerProjectileMaterial);
    projectile.reset(origin, target, {
      ...spec,
      life: spec.life ?? 2.5,
      spriteFrames: this.playerProjectileTextures,
      spriteFrameRate: 24,
      spriteSize: spec.kind === 'eggSpecial' ? 1.35 : 1.05,
      spriteOpacity: 0.96,
      spriteTrailCount: 3
    });
    this.projectiles.push(projectile);
  }

  spawnEnemyProjectile(origin, target, stats) {
    const projectile = this.projectilePool.acquire();
    projectile.setMaterial(this.enemyProjectileMaterial);
    const start = origin.clone();
    start.y = 1.2;
    const aim = target.clone();
    aim.y = this.player.visualHeight + 1.0;
    const birdThreat = this.elapsed >= 150 && this.player.form === 'bird';
    projectile.reset(start, aim, {
      kind: 'enemy',
      damage: stats.damage * (birdThreat ? 1.35 : 1),
      speed: birdThreat ? 16 : stats.bulletSpeed,
      radius: 0.2,
      life: 2.8,
      spriteFrames: this.enemyProjectileTextures,
      spriteFrameRate: 24,
      spriteSize: 1.15,
      spriteOpacity: 0.95
    });
    this.projectiles.push(projectile);
  }

  spawnSniperProjectile(origin, target, stats) {
    const projectile = this.projectilePool.acquire();
    projectile.setMaterial(this.enemyProjectileMaterial);
    const start = origin.clone();
    start.y = 1.4;
    projectile.reset(start, target, {
      kind: 'enemy',
      damage: stats.damage,
      speed: stats.bulletSpeed,
      radius: stats.bulletRadius,
      life: stats.bulletLife,
      homingTurnRate: stats.homingTurnRate,
      birdHitBonus: stats.birdHitBonus,
      spriteFrames: this.enemyProjectileTextures,
      spriteFrameRate: 24,
      spriteSize: 1.5,
      spriteOpacity: 1,
      spriteTrailCount: 4,
      spriteTrailOpacity: 0.45
    });
    this.projectiles.push(projectile);
  }

  releaseProjectile(projectile) {
    this.projectilePool.release(projectile);
  }

  clearProjectiles() {
    for (const projectile of this.projectiles) {
      this.releaseProjectile(projectile);
    }
    this.projectiles.length = 0;
  }

  spawnXp(position, value) {
    this.spawnPickup(position, 'xp', Math.round(value * Config.xp.rewardMultiplier));
  }

  spawnPickup(position, type, value = null) {
    const orb = this.xpPool.acquire();
    const offset = randomPointInCircle(Config.pickups.spawnOffsetRadius, 0);
    offset.add(position);
    orb.reset(offset, value, type);
    this.xpOrbs.push(orb);
  }

  spawnRandomPickup(position, source = 'enemy') {
    const chance = Config.pickups.dropChance[source] ?? Config.pickups.dropChance.enemy ?? 0;
    if (Math.random() > chance) return;
    const table = Config.pickups.dropWeights[source] ?? Config.pickups.dropWeights.enemy;
    if (!table?.length) return;
    const total = table.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = Math.random() * total;
    for (const entry of table) {
      roll -= entry.weight;
      if (roll > 0) continue;
      this.spawnPickup(position, entry.type);
      return;
    }
  }

  releaseXp(orb) {
    this.xpPool.release(orb);
  }

  cleanupLists() {
    for (let i = this.eggs.length - 1; i >= 0; i--) {
      if (this.eggs[i].dead) this.eggs.splice(i, 1);
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].dead) {
        this.scene.remove(this.enemies[i].object);
        this.enemies[i].dispose();
        this.enemies.splice(i, 1);
      }
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (!this.projectiles[i].active) this.projectiles.splice(i, 1);
    }
    for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
      if (!this.xpOrbs[i].active) this.xpOrbs.splice(i, 1);
    }
  }

  spawnPulseSpriteEffect(position, range) {
    const texture = this.pulseEffectTexture;
    if (!texture?.image) return false;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xd8fbff,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(position.x, 0.16, position.z);
    mesh.renderOrder = 4;
    this.scene.add(mesh);

    this.effects.push({
      object: mesh,
      life: 0.58,
      duration: 0.58,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const expand = t * (2 - t);
        const fade = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 1;
        mesh.scale.setScalar(Math.max(0.01, range * (0.12 + expand * 0.88)));
        material.opacity = 0.46 * (1 - t * 0.22) * fade;
      }
    });
    this.spawnParticleBurst(position, 22, 0xcffff9, range * 0.42, 0.48, 0.34);
    return true;
  }

  spawnPulseEffect(position, range) {
    if (this.spawnPulseSpriteEffect(position, range)) return;
    const segments = Math.max(32, Config.performance.effectSegments * 2);
    const group = new THREE.Group();
    group.name = 'PulseRangeEffect';
    group.position.set(position.x, 0.14, position.z);
    group.rotation.x = -Math.PI / 2;
    group.renderOrder = 4;

    const fillMaterial = new THREE.MeshBasicMaterial({
      color: 0x62fff0,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const outerMaterial = new THREE.MeshBasicMaterial({
      color: 0xe7fffb,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const guideMaterial = new THREE.MeshBasicMaterial({
      color: 0x8dfff3,
      transparent: true,
      opacity: 0.29,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const fill = new THREE.Mesh(new THREE.CircleGeometry(1, segments), fillMaterial);
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.91, 1.0, segments), outerMaterial);
    const guide = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.63, segments), guideMaterial);
    const core = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, segments), coreMaterial);
    group.add(fill, outer, guide, core);
    this.scene.add(group);

    this.effects.push({
      object: group,
      life: 0.62,
      duration: 0.62,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const expand = 1 - (1 - t) ** 3;
        const fade = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
        group.scale.setScalar(range * (0.18 + expand * 0.82));
        fillMaterial.opacity = 0.11 * (1 - t * 0.65) * fade;
        outerMaterial.opacity = 0.62 * (1 - t * 0.18) * fade;
        guideMaterial.opacity = 0.29 * Math.max(0, 1 - Math.abs(t - 0.45) / 0.45) * fade;
        coreMaterial.opacity = 0.34 * (1 - t) * fade;
      }
    });
    this.spawnParticleBurst(position, 54, 0xcffff9, range * 0.48, 0.56, 0.58);
  }

  spawnBurstSpriteEffect(position, range) {
    const textures = this.burstEffectTextures;
    if (!textures?.length) return;

    const material = new THREE.SpriteMaterial({
      map: textures[0],
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(material);
    const targetHeight = range * 1.45;
    const targetWidth = targetHeight * BURST_EFFECT_ASPECT;
    sprite.position.set(position.x, Math.max(1.8, targetHeight * 0.18), position.z);
    sprite.scale.set(targetWidth, targetHeight, 1);
    sprite.renderOrder = 8;
    this.scene.add(sprite);

    this.effects.push({
      object: sprite,
      life: 0.56,
      duration: 0.56,
      frame: 0,
      update(effect, dt) {
        effect.life -= dt;
        const t = Math.min(1, 1 - effect.life / effect.duration);
        const frame = Math.min(textures.length - 1, Math.floor(t * textures.length));
        if (frame !== effect.frame) {
          effect.frame = frame;
          material.map = textures[frame];
          material.needsUpdate = true;
        }
        const fadeIn = Math.min(1, t / 0.08);
        const fadeOut = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1;
        const grow = 1 + t * 0.08;
        material.opacity = 0.9 * fadeIn * fadeOut;
        sprite.scale.set(targetWidth * grow, targetHeight * grow, 1);
      }
    });
  }

  spawnBurstSuperPulseEffect(position, range) {
    const texture = this.burstSuperPulseTexture;
    if (!texture?.image) return false;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(position.x, 0.22, position.z);
    mesh.renderOrder = 7;
    this.scene.add(mesh);

    this.effects.push({
      object: mesh,
      life: 0.72,
      duration: 0.72,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const expand = 1 - (1 - t) ** 4;
        const fade = t > 0.64 ? Math.max(0, 1 - (t - 0.64) / 0.36) : 1;
        mesh.scale.setScalar(Math.max(0.01, range * (0.1 + expand * 1.03)));
        material.opacity = 0.78 * (1 - t * 0.18) * fade;
        mesh.rotation.z += dt * 0.34;
      }
    });
    return true;
  }

  spawnBurstEffect(position, range, color = PLAYER_BURST_COLOR) {
    const isPlayerBurst = color === PLAYER_BURST_COLOR;
    const usedSuperPulse = isPlayerBurst && this.spawnBurstSuperPulseEffect(position, range);
    if (!usedSuperPulse) {
      if (isPlayerBurst) this.spawnBurstSpriteEffect(position, range);
      this.spawnRingEffect(position, range, color, 0.82, 0.72);
      this.spawnRingEffect(position, range * 0.55, 0xffffff, 0.58, 0.48);
      this.spawnParticleBurst(position, 96, color, range * 0.75, 0.65);
    } else {
      this.spawnParticleBurst(position, 54, color, range * 0.64, 0.64, 0.72);
    }
    const lightIntensity = usedSuperPulse ? 10 : 8;
    const lightDuration = usedSuperPulse ? 0.65 : 0.55;
    const light = new THREE.PointLight(color, lightIntensity, range * 2.1);
    light.position.set(position.x, 3.2, position.z);
    this.scene.add(light);
    this.effects.push({
      object: light,
      life: lightDuration,
      duration: lightDuration,
      update(effect, dt) {
        effect.life -= dt;
        light.intensity = lightIntensity * Math.max(0, effect.life / effect.duration);
      }
    });
  }

  startTsukimiBurstBeam(player, length, width, duration) {
    const texture = this.tsukimiBeamTexture;
    if (!texture?.image) return;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const group = new THREE.Group();
    group.name = 'TsukimiSustainedBeam';
    const visualWidth = Math.max(0.72, width * 0.26);
    const geometry = new THREE.PlaneGeometry(visualWidth, length);
    const emitters = player.seeds.length > 0 ? player.seeds : [player.group];
    const beams = emitters.map((emitter) => {
      const beamGroup = new THREE.Group();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.z = length * 0.5;
      mesh.renderOrder = 8;
      beamGroup.add(mesh);
      group.add(beamGroup);
      return {
        emitter,
        group: beamGroup,
        mesh,
        origin: new THREE.Vector3()
      };
    });
    this.scene.add(group);
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const pulse = 0.92 + Math.sin(t * Math.PI * 15) * 0.08;
        for (const beam of beams) {
          beam.emitter.getWorldPosition(beam.origin);
          beam.group.position.copy(beam.origin);
          beam.group.rotation.y = player.faceAngle;
          beam.mesh.scale.x = pulse;
        }
        const fadeIn = Math.min(1, t / 0.08);
        const fadeOut = effect.life < 0.18 ? Math.max(0, effect.life / 0.18) : 1;
        material.opacity = (0.82 + Math.sin(t * Math.PI * 22) * 0.12) * fadeIn * fadeOut;
      }
    });
    for (const beam of beams) {
      beam.emitter.getWorldPosition(beam.origin);
      this.spawnParticleBurst(beam.origin, 12, 0xb8f6ff, 0.7, 0.32, 0.72);
    }
  }
  spawnKiichigoSlashEffect(position, angle, range, index, onMove) {
    const texture = this.kiichigoSlashTexture;
    if (!texture?.image) return;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    const origin = position.clone();
    const direction = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
    const side = new THREE.Vector3(direction.z, 0, -direction.x);
    const lane = index - (Config.player.kiichigoSlashCount - 1) * 0.5;
    const size = 3.8;
    mesh.position.set(origin.x, 0.36, origin.z);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -angle;
    mesh.scale.setScalar(size);
    mesh.renderOrder = 8;
    this.scene.add(mesh);
    this.effects.push({
      object: mesh,
      life: 1.45,
      duration: 1.45,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const outward = Math.sin(t * Math.PI) * range;
        const backward = Math.max(0, (t - 0.58) / 0.42) ** 1.35 * range * 0.46;
        const lateral = Math.sin(t * Math.PI) * lane * 3.1 + Math.sin(t * Math.PI * 2) * (lane === 0 ? 2.2 : lane * 1.1);
        mesh.position.x = origin.x + direction.x * (outward - backward) + side.x * lateral;
        mesh.position.z = origin.z + direction.z * (outward - backward) + side.z * lateral;
        mesh.rotation.z += dt * (index % 2 === 0 ? 12.5 : -12.5);
        const fadeIn = Math.min(1, t / 0.06);
        const fadeOut = Math.min(1, effect.life / 0.2);
        material.opacity = 0.96 * fadeIn * fadeOut;
        const pulse = 0.92 + Math.sin(t * Math.PI * 8) * 0.08;
        mesh.scale.setScalar(size * pulse);
        onMove?.(mesh.position, 2.15);
      }
    });
    this.spawnParticleBurst(position, 18, 0xff6db2, 1.8, 0.38, 0.8);
  }
  spawnMotherShockwaveWarning(position, range, duration) {
    const texture = this.motherShockwaveTexture;
    if (!texture?.image) return;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xff3038,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(position.x, 0.18, position.z);
    mesh.scale.setScalar(range * 0.88);
    mesh.renderOrder = 5;
    this.scene.add(mesh);
    this.effects.push({
      object: mesh,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const pulse = 0.5 + Math.sin(t * Math.PI * 10) * 0.5;
        mesh.scale.setScalar(range * (0.82 + t * 0.06));
        material.opacity = (0.08 + pulse * 0.18) * Math.min(1, effect.life * 5);
      }
    });
    if (Config.egg.motherShockwaveTimingRing) this.spawnMotherShockwaveTimingRings(position, range, duration);
  }

  // The outline marks how far the ground wave reaches (seen from the wide bird camera); a ring at the
  // player's feet closes to nothing when the wave fires, shown only while a human-form player is in range.
  spawnMotherShockwaveTimingRings(position, range, duration) {
    const segments = Config.performance.effectSegments * 2;
    const edgeMaterial = new THREE.MeshBasicMaterial({
      color: 0xff5a60, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const edge = new THREE.Mesh(new THREE.RingGeometry(range - 0.32, range, segments), edgeMaterial);
    edge.position.set(position.x, 0.2, position.z);
    edge.rotation.x = -Math.PI / 2;
    edge.renderOrder = 6;
    const closingMaterial = new THREE.MeshBasicMaterial({
      color: 0xff3a44, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const closing = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, segments), closingMaterial);
    closing.rotation.x = -Math.PI / 2;
    closing.renderOrder = 7;
    const group = new THREE.Group();
    group.add(edge, closing);
    this.scene.add(group);
    const player = this.player;
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const fadeIn = Math.min(1, t / 0.12);
        edgeMaterial.opacity = (0.5 + Math.sin(t * Math.PI * 12) * 0.25) * fadeIn;
        const threatened = player && !player.dead && player.form !== 'bird'
          && horizontalDistanceSq(position, player.position) <= range * range;
        closing.visible = threatened;
        if (!threatened) return;
        closing.position.set(player.position.x, 0.22, player.position.z);
        closing.scale.setScalar(Math.max(0.05, 3.4 * (1 - t)));
        closingMaterial.opacity = 0.9 * fadeIn;
      }
    });
  }

  spawnMotherShockwave(position, range, damage, duration) {
    const texture = this.motherShockwaveTexture;
    if (!texture?.image) return;
    const primaryMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xff4a50,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const echoMaterial = primaryMaterial.clone();
    echoMaterial.color.setHex(0xff101c);
    echoMaterial.opacity = 0.68;
    const primary = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), primaryMaterial);
    const echo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), echoMaterial);
    primary.scale.setScalar(0.1);
    echo.scale.setScalar(0.1);
    const group = new THREE.Group();
    group.name = 'MotherDoubleShockwave';
    group.position.set(position.x, 0.24, position.z);
    group.rotation.x = -Math.PI / 2;
    group.renderOrder = 7;
    group.add(primary, echo);
    this.scene.add(group);
    const player = this.player;
    let resolved = false;
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update: (effect, dt) => {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const radius = range * (1 - (1 - t) ** 2);
        const echoT = clamp((t - 0.12) / 0.88, 0, 1);
        const echoRadius = range * (1 - (1 - echoT) ** 2);
        primary.scale.setScalar(Math.max(0.1, radius));
        echo.scale.setScalar(Math.max(0.1, echoRadius));
        const fade = Math.max(0, 1 - Math.max(0, t - 0.72) / 0.28);
        primaryMaterial.opacity = 0.95 * fade;
        echoMaterial.opacity = 0.68 * Math.min(1, echoT * 5) * fade;
        if (resolved || !player || player.dead) return;
        const distance = Math.sqrt(horizontalDistanceSq(position, player.position));
        if (radius < distance) return;
        resolved = true;
        this.playSfx('motherImpact', { volume: 0.94, cooldown: 0.4 });
        if (player.form === 'bird') {
          this.spawnRingEffect(player.position, 3.2, 0xffd5d8, 0.72, 0.34);
          this.showMessage('\u9ce5\u5f62\u614b\uff1a\u885d\u6483\u6ce2\u7121\u52b9', 1.1);
          return;
        }
        player.takeDamage(damage * player.shockwaveDamageScale, { ignoreInvincibility: true });
        this.shake = Math.max(this.shake, 0.68);
      }
    });
    this.spawnRingEffect(position, 6.5, 0xff2835, 0.92, 0.48);
    this.spawnRingEffect(position, 4.2, 0xffffff, 0.68, 0.32);
    this.spawnParticleBurst(position, 82, 0xff2534, 6.2, 0.68, 0.82);
  }

  // Thirst mother (src/bosses.js): tether the chosen eggs; each tether fades as soon as its egg is broken.
  onThirstDrainStart(mother, eggs, seconds) {
    this.thirstStats.drains += 1;
    if (!this.thirstHintShown) {
      this.thirstHintShown = true;
      this.showMessage(`${getBossName(this.stage)}が卵を吸っている\n吸われる前に壊せば回復させない。鳥や魚で先に食べよう`, 3.2, MessagePriority.important);
    } else {
      this.showMessage('卵が吸われている！', 1.4);
    }
    if (Config.audio.newSfx) this.playSfx('thirstDrain', { volume: 0.75, cooldown: 0.4 });
    else this.playSfx('motherCharge', { volume: 0.6, cooldown: 0.4 });
    for (const egg of eggs) this.spawnThirstTether(mother, egg, seconds);
  }

  onThirstDrainEnd(mother, consumed, total, heal) {
    this.thirstStats.eggsConsumed += consumed;
    this.thirstStats.eggsDenied += total - consumed;
    this.thirstStats.healed += heal;
    if (consumed > 0) {
      mother.hitPulse = Math.max(mother.hitPulse, 0.03);
      mother.beatSwell = 1;
      this.spawnRingEffect(mother.position, 4.4, 0x7fe9ff, 0.8, 0.5);
      this.spawnParticleBurst(mother.position, 40, 0x9ff3ff, 3.2, 0.6, 0.8);
      this.showMessage(`${getBossName(this.stage)}が回復した（卵 ${consumed} 個）`, 1.6);
    } else {
      this.showMessage('全部壊した！ 回復させなかった', 1.6);
    }
  }

  // Pursuer (src/bosses.js): stops, opens its shell and lays an egg behind itself (away from the player).
  onPursuerLayStart(mother, seconds) {
    this.pursuerStats.lays += 1;
    // 翼獣の体は、止まっている間ずっと首と翼を持ち上げて胸を開く（attack を止まる長さに合わせる）
    const layClip = mother.creatureActions?.attack?.getClip();
    if (layClip) mother.playCreatureOneShot('attack', { timeScale: layClip.duration / seconds });
    if (!this.pursuerHintShown) {
      this.pursuerHintShown = true;
      this.showMessage(`${getBossName(this.stage)}が立ち止まって卵を産んでいる
殻が開いているあいだだけ攻撃が効く`, 3.2, MessagePriority.important);
    }
    this.spawnRingEffect(mother.position, 3.6, 0xffe066, 0.85, Math.min(0.6, seconds));
    this.playSfx('motherCharge', { volume: 0.5, cooldown: 0.4 });
    const away = new THREE.Vector3(mother.position.x - this.player.position.x, 0, mother.position.z - this.player.position.z);
    if (away.lengthSq() < 0.01) away.set(0, 0, 1);
    away.normalize().multiplyScalar(3.6).add(mother.position);
    if (!this.isBlockedByBuilding(away, 1.5) && this.spawnEgg(away, false, { ignoreCap: true })) {
      this.pursuerStats.eggs += 1;
      this.spawnDust(away, 0xffe066);
    }
  }

  onPursuerLayEnd(mother) {
    this.spawnRingEffect(mother.position, 3.2, 0x9aa3a8, 0.5, 0.35);
  }

  // Floodgate mother (src/bosses.js): bitten while submerged, surfaces stunned on the third bite, sends tadpole lines.
  onFloodgateBite(mother, bites, needed) {
    this.floodgateStats.bites += 1;
    mother.playCreatureOneShot?.('hit');
    this.spawnRingEffect(mother.position, 3.4, 0x5fd0ff, 0.7, 0.4);
    if (Config.audio.newSfx) this.playSfx('fishBite', { volume: 0.85, cooldown: 0.1 });
    else this.playSfx('birdFeed', { volume: 0.8, cooldown: 0.1 });
    this.showMessage(`噛みついた ${bites}/${needed}`, 0.9);
  }

  onFloodgateSurface(mother, seconds) {
    this.floodgateStats.bites += 1;
    mother.playCreatureOneShot?.('surface');
    this.floodgateStats.surfaces += 1;
    this.spawnBurstEffect(mother.position, 6, 0x9ff3ff);
    this.spawnRingEffect(mother.position, 4.2, 0xffe066, 0.9, 0.6);
    this.playSfx('motherRelease', { volume: 0.7, cooldown: 0.4 });
    this.showMessage(`${getBossName(this.stage)}が浮上して気絶した！ 今のうちに人間形態で撃とう`, Math.min(3, seconds), MessagePriority.important);
  }

  onFloodgateSubmerge(mother) {
    this.spawnRingEffect(mother.position, 3.6, 0x5fd0ff, 0.6, 0.5);
    this.showMessage(`${getBossName(this.stage)}がまた潜った`, 1.2);
  }

  onFloodgateStream(mother, count) {
    const cfg = Config.boss.floodgateMother;
    if (!this.floodgateHintShown) {
      this.floodgateHintShown = true;
      this.showMessage(`${getBossName(this.stage)}は水に潜っていて攻撃が効かない
魚形態で3回噛みつくと浮上する`, 3.4, MessagePriority.important);
    }
    this.floodgateStats.streams += 1;
    mother.playCreatureOneShot?.('attack');
    const { direction, points } = floodgateStreamPoints(mother.position, this.player.position, count, cfg.streamStart, cfg.streamSpacing);
    const line = [];
    for (const point of points) {
      const position = new THREE.Vector3(point.x, 0, point.z);
      if (!this.isWaterPosition(position)) break;
      const tadpole = this.spawnEnemy('tadpole', position, null, { ignoreCap: true });
      tadpole.position.set(point.x, 0, point.z);
      tadpole.stream = { x: direction.x, z: direction.z, speed: cfg.streamSpeed, timer: cfg.streamSeconds, damage: cfg.streamDamage };
      // A line is a passing hazard: it dissolves a little after it stops instead of growing into frogs.
      tadpole.lifeTimer = cfg.streamSeconds + cfg.streamLinger;
      tadpole.matureTimer = Infinity;
      this.floodgateStats.tadpoles += 1;
      line.push(tadpole);
    }
    this.spawnRingEffect(mother.position, 3.2, 0x5fd0ff, 0.55, 0.45);
    if (cfg.streamTelegraph && line.length > 0) this.spawnTadpoleLineEffect(points[0], direction, line, cfg);
  }

  // 帯（縁と両端がぼける）と引き波（魚の後ろへ開く 2 本の筋）の絵。1 度だけ作って使い回す。
  getTadpoleLineTextures() {
    if (this.tadpoleLineTextures) return this.tadpoleLineTextures;
    const paint = (width, height, alphaAt) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      const image = context.createImageData(width, height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          image.data[i] = image.data[i + 1] = image.data[i + 2] = 255;
          // side: 中心 0・縁 1、back: 泳ぐ向きの先 0・後ろ 1
          image.data[i + 3] = 255 * clamp(alphaAt(Math.abs((x + 0.5) / width * 2 - 1), (y + 0.5) / height), 0, 1);
        }
      }
      context.putImageData(image, 0, 0);
      return new THREE.CanvasTexture(canvas);
    };
    this.tadpoleLineTextures = {
      strip: paint(32, 128, (side, back) => (1 - side ** 3) * Math.min(1, back / 0.08, (1 - back) / 0.08)),
      wake: paint(64, 128, (side, back) => {
        const arm = Math.exp(-(((side - 0.12 - back * 0.68) / (0.1 + back * 0.06)) ** 2));
        const foam = 0.45 * Math.exp(-((side / (0.16 + back * 0.4)) ** 2));
        return (arm + foam) * (1 - back) ** 0.8 * Math.min(1, back / 0.06);
      })
    };
    return this.tadpoleLineTextures;
  }

  // A24（2026-12-06）: オタマジャクシの列の通り道を水面の淡い帯で示し、泳いでいる間は 1 匹ずつ白い引き波を付ける。
  // 帯は先頭が泳ぎ切る所まで（陸かマップの縁で切る）で、列が止まると消える。
  spawnTadpoleLineEffect(start, direction, tadpoles, cfg) {
    const travel = cfg.streamSpacing * (tadpoles.length - 1) + cfg.streamSpeed * cfg.streamSeconds;
    const probe = new THREE.Vector3();
    // マップの外も水の判定になるので、敵が動ける縁（半径 - 1.2）で止める
    const length = floodgateStreamPathLength(start, direction, travel, (p) => (
      Math.hypot(p.x, p.z) <= Config.map.radius - 1.2 && this.isWaterPosition(probe.set(p.x, 0, p.z))));
    // 寝かせた板の上端（テクスチャの上）が泳ぐ向きになる角度
    const angle = Math.atan2(direction.x, direction.z);
    const textures = this.getTadpoleLineTextures();
    const group = new THREE.Group();
    group.name = 'TadpoleLineTelegraph';
    const opacity = cfg.streamTelegraphOpacity;
    const stripMaterial = new THREE.MeshBasicMaterial({ map: textures.strip, color: 0xbff4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    if (length > 0.5) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(cfg.streamTelegraphWidth, length), stripMaterial);
      strip.rotation.x = -Math.PI / 2;
      strip.rotation.z = angle + Math.PI;
      strip.position.set(start.x + direction.x * length * 0.5, 0.1, start.z + direction.z * length * 0.5);
      strip.renderOrder = 3;
      group.add(strip);
    }
    const wakeGeometry = new THREE.PlaneGeometry(1.5, 2.8);
    const wakes = tadpoles.map((tadpole) => {
      const material = new THREE.MeshBasicMaterial({ map: textures.wake, color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
      const mesh = new THREE.Mesh(wakeGeometry, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = angle + Math.PI;
      mesh.renderOrder = 4;
      group.add(mesh);
      return { tadpole, mesh, material };
    });
    this.scene.add(group);
    const duration = cfg.streamSeconds + 0.35;
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const fadeIn = Math.min(1, t / 0.08);
        const fadeOut = Math.min(1, effect.life / 0.35);
        stripMaterial.opacity = opacity * fadeIn * fadeOut * (0.8 + Math.sin(t * Math.PI * 10) * 0.2);
        for (const wake of wakes) {
          const { tadpole, mesh, material } = wake;
          const swimming = !tadpole.dead && tadpole.stream?.timer > 0;
          material.opacity = swimming ? 0.62 * fadeIn : Math.max(0, material.opacity - dt * 3);
          if (!swimming) continue;
          // 引き波は魚の少し後ろに伸ばす
          mesh.position.set(tadpole.position.x - direction.x * 1.1, 0.14, tadpole.position.z - direction.z * 1.1);
          mesh.scale.x = 0.85 + Math.sin(t * Math.PI * 18 + tadpole.position.x) * 0.15;
        }
      }
    });
  }

  // Great wave (src/bosses.js updateTide): on water stages the boss floods the whole map after a countdown.
  // Only a player swimming in fish form is safe.
  updateBossTide(dt) {
    const cfg = Config.boss.tide;
    const mother = this.motherEgg;
    if (!cfg.enabled || !this.isWaterStage || !mother || mother.dead) return;
    this.tide ??= createTideState(cfg);
    // A surfaced floodgate mother calls the wave off. Once the white lotus core opens it alternates its own shockwave
    // (dodged as a bird) and inhale (resisted as a human), so the wave (dodged as a fish) stops there for good.
    const stunned = mother.floodgate?.state === 'surfaced' || mother.lotus?.state === 'open';
    const canStart = tideClearOfShockwave(mother, cfg, Config.egg.motherShockwaveInterval);
    const event = updateTide(this.tide, dt, cfg, { canStart, stunned });
    if (event === 'warn') this.onTideWarning(mother, cfg.warning);
    else if (event === 'strike') this.onTideStrike(mother, cfg.damage);
    else if (event === 'cancel') this.onTideCancel(mother);
  }

  onTideWarning(mother, seconds) {
    this.tideStats.warnings += 1;
    this.playSfx('motherCharge', { volume: 0.95, cooldown: 0.4 });
    this.spawnRingEffect(mother.position, 7, 0x5fd0ff, 0.85, 0.8);
    this.spawnTideWarning(seconds);
  }

  onTideCancel(mother) {
    this.tideStats.cancelled += 1;
    this.hud.showTideFlash(false);
    this.showMessage(`${getBossName(this.stage)}が${mother.lotus ? '開いて' : '浮上して'}、大波が止まった`, 1.6);
  }

  onTideStrike(mother, damage) {
    this.tideStats.strikes += 1;
    this.playSfx('motherRelease', { volume: 1, cooldown: 0.4 });
    this.spawnTideWave(mother.position);
    this.hud.showTideFlash(true);
    const player = this.player;
    if (!player || player.dead) return;
    if (!tideHitsPlayer(player)) {
      this.tideStats.dodged += 1;
      this.spawnRingEffect(player.position, 3.2, 0xbff4ff, 0.72, 0.4);
      this.showMessage('潜って大波をやり過ごした', 1.3);
      this.shake = Math.max(this.shake, 0.3);
      return;
    }
    player.takeDamage(damage, { ignoreInvincibility: true });
    this.spawnParticleBurst(player.position, 40, 0xbff4ff, 3.2, 0.6);
    this.shake = Math.max(this.shake, 0.8);
  }

  // The map's edge glows while the wave builds; a ring at the player's feet closes to nothing when it breaks,
  // shown only while the player is not swimming in fish form.
  spawnTideWarning(duration) {
    const segments = Config.performance.effectSegments * 2;
    const edgeMaterial = new THREE.MeshBasicMaterial({
      color: 0x5fd0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const edge = new THREE.Mesh(new THREE.RingGeometry(Config.map.radius - 2.4, Config.map.radius, segments), edgeMaterial);
    edge.rotation.x = -Math.PI / 2;
    edge.position.y = 0.2;
    const closingMaterial = new THREE.MeshBasicMaterial({
      color: 0x7fe2ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const closing = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, segments), closingMaterial);
    closing.rotation.x = -Math.PI / 2;
    closing.renderOrder = 7;
    const group = new THREE.Group();
    group.add(edge, closing);
    this.scene.add(group);
    const player = this.player;
    const tide = this.tide;
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        // Called off (the floodgate mother surfaced): fade out at once.
        if (tide.state !== 'warning') effect.life = Math.min(effect.life, 0);
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        const fadeIn = Math.min(1, t / 0.1);
        edgeMaterial.opacity = (0.35 + Math.sin(t * Math.PI * 14) * 0.2 + t * 0.3) * fadeIn;
        edge.scale.setScalar(1 - t * 0.04);
        const threatened = player && !player.dead && tideHitsPlayer(player);
        closing.visible = threatened;
        if (!threatened) return;
        closing.position.set(player.position.x, 0.22, player.position.z);
        closing.scale.setScalar(Math.max(0.05, 3.4 * (1 - t)));
        closingMaterial.opacity = 0.9 * fadeIn;
      }
    });
  }

  // The wave breaking: a blue ring sweeps from the boss across the whole map.
  spawnTideWave(position) {
    const texture = this.motherShockwaveTexture;
    const range = Config.map.radius * 2.1;
    const duration = 0.9;
    const material = new THREE.MeshBasicMaterial({
      map: texture ?? null,
      color: 0x6fdcff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(texture?.image ? new THREE.PlaneGeometry(2, 2) : new THREE.RingGeometry(0.9, 1, 96), material);
    mesh.name = 'BossTideWave';
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(position.x, 0.26, position.z);
    mesh.renderOrder = 7;
    this.scene.add(mesh);
    this.effects.push({
      object: mesh,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        mesh.scale.setScalar(Math.max(0.1, range * (1 - (1 - t) ** 2)));
        material.opacity = 0.9 * Math.max(0, 1 - Math.max(0, t - 0.6) / 0.4);
      }
    });
    this.spawnRingEffect(position, 9, 0xffffff, 0.8, 0.5);
    this.spawnParticleBurst(position, 90, 0x9fe8ff, 7, 0.8, 0.85);
  }

  // Swarm mother (src/bosses.js): three sisters around the chosen spot, each with hpShare of the stage's mother HP,
  // joined by threads of light.
  spawnSwarmMother(center, count) {
    const cfg = Config.boss.swarmMother;
    const limit = Config.map.radius - 3;
    const points = swarmPositions(center, count, cfg.spread, Math.random() * TAU,
      (point) => Math.hypot(point.x, point.z) > limit || this.isBlockedByBuilding(point, 3));
    const members = points.map((point) => {
      const mother = this.spawnEgg(new THREE.Vector3(point.x, 0, point.z), true);
      mother.maxHp *= this.motherHpScale * cfg.hpShare;
      mother.hp = mother.maxHp;
      return mother;
    });
    linkSwarm(members);
    this.spawnSwarmThreads(members);
  }

  // White lotus core (src/bosses.js, E15 phases 1-2): the core at the chosen spot and six smaller petals around it.
  // Petals that would sit in the water or a building are pulled inward.
  spawnWhiteLotus(center) {
    const cfg = Config.boss.whiteLotusCore;
    const limit = Config.map.radius - 3;
    const blocked = (point) => Math.hypot(point.x, point.z) > limit || this.isBlockedByBuilding(point, 2)
      || (this.isWaterStage && !this.isWaterStageLand(point, 1));
    const rotation = Math.random() * TAU;
    // On the flooded final map the player cannot take bird form in the water (it becomes fish), so the shockwave
    // could not be dodged there: put the core on land where every petal also stands on land, as far from the player as possible.
    if (this.isWaterStage) center = this.findLotusCenter(cfg, rotation, blocked) ?? center;
    const core = this.spawnEgg(center.clone(), true);
    core.maxHp *= this.motherHpScale * cfg.coreHpShare;
    core.hp = core.maxHp;
    const points = swarmPositions(center, cfg.petalCount, cfg.petalSpread, rotation, blocked);
    const petals = points.map((point) => {
      const petal = this.spawnEgg(new THREE.Vector3(point.x, 0, point.z), true);
      petal.maxHp *= this.motherHpScale * cfg.petalHpShare;
      petal.hp = petal.maxHp;
      petal.baseModelScale.multiplyScalar(cfg.petalScale);
      petal.ring.scale.setScalar(cfg.petalScale + 0.1);
      return petal;
    });
    if (this.tripoEnemyModelsEnabled) {
      core.useCreatureModel(this.cloneGameplayModel('lotusCoreTripo'));
      for (const petal of petals) {
        if (petal.useCreatureModel(this.cloneGameplayModel('lotusPetalTripo'))) petal.baseModelScale.multiplyScalar(cfg.petalScale);
      }
    }
    const lotus = linkLotus(core, petals, cfg.petalSpecies.map((type) => this.lotusSpeciesAvailable(type) ? type : 'chaser'));
    this.lotusStats = lotus.stats;
  }

  findLotusCenter(cfg, rotation, blocked) {
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < 60; i++) {
      const point = this.randomWaterStageLandPoint(0.7);
      if (blocked(point)) continue;
      let onLand = 0;
      for (let p = 0; p < cfg.petalCount; p++) {
        const angle = rotation + p / cfg.petalCount * TAU;
        if (!blocked({ x: point.x + Math.sin(angle) * cfg.petalSpread, z: point.z + Math.cos(angle) * cfg.petalSpread })) onLand++;
      }
      const score = onLand * 100000 + horizontalDistanceSq(point, this.player.position);
      if (score > bestScore) { best = point; bestScore = score; }
    }
    return best;
  }

  // A petal's species only appears if that species is switched on (Config.enemy.<type>.enabled).
  lotusSpeciesAvailable(type) {
    return Config.enemy[type]?.enabled !== false;
  }

  // A petal hatches its species beside itself, even over the enemy cap. Returns the enemy (the flock's first bird).
  spawnLotusBrood(petal, type) {
    const position = petal.position.clone();
    if (type === 'swarmbird') return this.hatchSwarmFlock({ position, dead: false });
    const enemy = this.spawnEnemy(type, position, null, { ignoreCap: true });
    if (enemy?.type === 'splitshell') this.onSplitshellSpawned();
    if (enemy) this.spawnRingEffect(petal.position, 2.4, 0xfff2f6, 0.6, 0.45);
    return enemy;
  }

  onLotusPetalBroken(petal, broken, opened) {
    const cfg = Config.boss.whiteLotusCore;
    this.scene.remove(petal.object);
    this.playSfx('eggBreak', { volume: 0.8, cooldown: 0.1 });
    this.spawnBurstEffect(petal.position, 5, 0xfff2f6);
    if (opened) {
      petal.lotus.stats.openedAt = Math.round(this.elapsed);
      this.spawnBurstEffect(petal.lotus.core.position, 9, 0xffe066);
      this.playSfx('motherCharge', { volume: 0.85, cooldown: 0.3 });
      this.showMessage('白蓮の核が開いた！ 衝撃波と吸い込みが交互に来る\n衝撃波は鳥形態、吸い込みは人間形態でしのぐ', 3.6, MessagePriority.important);
    } else if (broken < cfg.openAfterPetals) {
      this.showMessage(`花弁を壊した（${broken}/${cfg.openAfterPetals}）`, 1.6);
    }
  }

  // The open core's attacks. The shockwave reuses the mother egg's ground wave; the inhale pulls (applyLotusInhale).
  onLotusAttack(core, event) {
    const egg = Config.egg;
    const cfg = Config.boss.whiteLotusCore;
    // shockwaveState mirrors the mother egg so the bot (scripts/bot-play.mjs) sees the warning too.
    if (event === 'shockwaveWarning') {
      core.shockwaveState = 'warning';
      this.hud.showBossWarning(cfg.shockwaveWarning, this.player?.form);
      this.spawnMotherShockwaveWarning(core.position, egg.motherShockwaveRange, cfg.shockwaveWarning);
      this.playSfx('motherCharge', { volume: 0.92, cooldown: 0.4 });
    } else if (event === 'shockwave') {
      core.shockwaveState = 'idle';
      this.spawnMotherShockwave(core.position, egg.motherShockwaveRange, egg.motherShockwaveDamage, egg.motherShockwaveDuration);
      this.playSfx('motherRelease', { volume: 0.94, cooldown: 0.4 });
    } else if (event === 'inhaleWarning') {
      this.showMessage('WARNING\n白蓮の核が息を吸う\n鳥形態だと引き寄せられる。人間形態で踏みとどまれ', cfg.inhaleWarning + 0.4, MessagePriority.warning);
      this.spawnRingEffect(core.position, cfg.inhaleRadius * 0.5, 0xfff2f6, 0.5, cfg.inhaleWarning);
      this.playSfx('motherCharge', { volume: 0.8, cooldown: 0.4 });
    } else if (event === 'inhaleStart') {
      this.lotusInhaleRingTimer = 0;
    }
  }

  // During the inhale: the player is drawn toward the core (strongly in bird form) and bitten when touching it.
  applyLotusInhale(core, dt) {
    const cfg = Config.boss.whiteLotusCore;
    const lotus = core.lotus;
    const player = this.player;
    this.lotusInhaleRingTimer = (this.lotusInhaleRingTimer ?? 0) - dt;
    if (this.lotusInhaleRingTimer <= 0) {
      this.lotusInhaleRingTimer = 0.45;
      this.spawnRingEffect(core.position, cfg.inhaleRadius * 0.35, 0xfff2f6, 0.35, 0.4);
    }
    const dx = core.position.x - player.position.x;
    const dz = core.position.z - player.position.z;
    const distance = Math.hypot(dx, dz);
    const pull = lotusInhalePull(distance, player.form, dt, cfg);
    if (pull > 0) {
      const next = new THREE.Vector3(player.position.x + dx / distance * pull, player.position.y, player.position.z + dz / distance * pull);
      if (!this.isBlockedByBuilding(next, 0.8)) {
        player.position.x = next.x;
        player.position.z = next.z;
      }
    }
    lotus.inhaleBiteTimer -= dt;
    if (distance <= cfg.inhaleBiteRadius && lotus.inhaleBiteTimer <= 0) {
      lotus.inhaleBiteTimer = cfg.inhaleBiteInterval;
      lotus.stats.bites += 1;
      player.takeDamage(cfg.inhaleDamage);
    }
  }

  // White lotus phase 3 (E16): the core hatches the shadow, a black copy of the chosen character (Enemy type 'shadow').
  spawnLotusShadow(core) {
    const enemy = this.spawnEnemy('shadow', core.position.clone(), null, { ignoreCap: true });
    if (!enemy) return null;
    this.lotusShadow = enemy;
    if (this.lotusStats) this.lotusStats.shadow = { hits: 0, damageTaken: 0, deflected: 0, mirrored: 0, downAt: null };
    this.spawnBurstEffect(core.position, 7, 0x5a2a8a);
    this.playSfx('motherCharge', { volume: 0.9, cooldown: 0.3 });
    this.showMessage('核から、黒い影法師が孵った\nこちらの形態を少し遅れて真似る。逆の形態のときだけ攻撃が通る', 4, MessagePriority.important);
    return enemy;
  }

  onShadowMirror(shadow) {
    if (this.lotusStats?.shadow) this.lotusStats.shadow.mirrored += 1;
  }

  onShadowDeflect() {
    if (this.lotusStats?.shadow) this.lotusStats.shadow.deflected += 1;
    this.showMessage('同じ形態の影法師には効かない。形態を変えた直後を狙え', 1.6);
  }

  onShadowHit(shadow, damage) {
    const stats = this.lotusStats?.shadow;
    if (!stats || damage <= 0) return;
    stats.hits += 1;
    stats.damageTaken += Math.round(damage);
  }

  onShadowDown(shadow) {
    const cfg = Config.enemy.shadow;
    if (this.lotusStats?.shadow) this.lotusStats.shadow.downAt = Math.round(this.elapsed);
    if (this.lotusStats) this.lotusStats.shadowDownAt = Math.round(this.elapsed);
    const player = this.player;
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * cfg.healOnDefeatRatio);
    this.spawnBurstEffect(shadow.position, 8, 0xffc94a);
    this.playSfx('eggBreak', { volume: 0.9, cooldown: 0.1 });
    this.showMessage('影法師がほどけた。核の守りが消えた', 2.4, MessagePriority.important);
  }

  // A sister fell: the threads to her turn red and a ring under her shrinks until she stands up again.
  onSwarmMemberDown(mother, standing, seconds) {
    this.playSfx('eggBreak', { volume: 0.8, cooldown: 0.1 });
    this.spawnBurstEffect(mother.position, 5, 0xffd56b);
    this.showMessage(`群れの母が1体倒れた\n${seconds}秒以内に残り${standing}体を倒せ`, 2.4, MessagePriority.important);
  }

  onSwarmMemberRevive(mother) {
    if (Config.audio.newSfx) this.playSfx('swarmRise', { volume: 0.8, cooldown: 0.3 });
    else this.playSfx('motherCharge', { volume: 0.7, cooldown: 0.3 });
    this.spawnRingEffect(mother.position, 4.2, 0xff5a5a, 0.85, 0.6);
    this.showMessage('群れの母が起き上がった', 1.6);
  }

  // The last sister fell: the fallen ones break with her.
  onSwarmMemberFinish(mother) {
    this.scene.remove(mother.object);
    this.spawnBurstEffect(mother.position, 7, 0xffd56b);
  }

  spawnSwarmThreads(members) {
    const group = new THREE.Group();
    const up = new THREE.Vector3(0, 1, 0);
    const from = new THREE.Vector3();
    const to = new THREE.Vector3();
    const axis = new THREE.Vector3();
    const threads = members.map((mother, i) => {
      const material = new THREE.MeshBasicMaterial({
        color: 0xffe6a0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 6, 1, true), material);
      group.add(beam);
      return { a: mother, b: members[(i + 1) % members.length], beam, material };
    });
    const timers = members.map((mother) => {
      const material = new THREE.MeshBasicMaterial({
        color: 0xff5a5a, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.1, Config.performance.effectSegments), material);
      ring.rotation.x = -Math.PI / 2;
      ring.visible = false;
      group.add(ring);
      return { mother, ring };
    });
    group.renderOrder = 6;
    this.scene.add(group);
    const reviveSeconds = Config.boss.swarmMother.reviveSeconds;
    let time = 0;
    this.effects.push({
      object: group,
      life: 1,
      update(effect, dt) {
        time += dt;
        if (members.every((mother) => mother.dead)) {
          effect.life = 0;
          return;
        }
        for (const thread of threads) {
          thread.beam.visible = !thread.a.dead && !thread.b.dead;
          if (!thread.beam.visible) continue;
          const broken = thread.a.swarmDown || thread.b.swarmDown;
          from.set(thread.a.position.x, 2.2, thread.a.position.z);
          to.set(thread.b.position.x, 2.2, thread.b.position.z);
          axis.subVectors(to, from);
          const length = axis.length();
          thread.beam.position.copy(from).addScaledVector(axis, 0.5);
          thread.beam.scale.set(1, Math.max(0.01, length), 1);
          if (length > 0.001) thread.beam.quaternion.setFromUnitVectors(up, axis.normalize());
          thread.material.color.setHex(broken ? 0xff5a5a : 0xffe6a0);
          thread.material.opacity = broken ? 0.4 + Math.sin(time * 10) * 0.25 : 0.45 + Math.sin(time * 3) * 0.12;
        }
        for (const timer of timers) {
          timer.ring.visible = timer.mother.swarmDown && !timer.mother.dead;
          if (!timer.ring.visible) continue;
          timer.ring.position.set(timer.mother.position.x, 0.2, timer.mother.position.z);
          timer.ring.scale.setScalar(0.35 + 0.65 * clamp(timer.mother.swarmDownTimer / reviveSeconds, 0, 1));
        }
      }
    });
  }

  // Hitting a boss that takes no damage right now: say why, at most every few seconds.
  onBossImmuneHit(mother) {
    if (!mother.floodgate || this.elapsed < this.floodgateImmuneHintTimer) return;
    this.floodgateImmuneHintTimer = this.elapsed + 4;
    this.showMessage('潜っていて効かない。魚形態で噛みつこう', 1.4);
  }

  // Hitting a boss that takes reduced damage right now (A50, 2026-12-04): the pursuer's closed shell deflects the hit —
  // white sparks fly off the shell back toward the player and a low clank plays, at most every closedHitInterval.
  onBossResistedHit(mother, source) {
    if (!mother.pursuit) return;
    const cfg = Config.boss.pursuer;
    this.pursuerStats.closedHits += 1;
    if (!cfg.closedHitFeedback || this.elapsed - this.pursuerClankAt < cfg.closedHitInterval) return;
    this.pursuerClankAt = this.elapsed;
    this.pursuerStats.clanks += 1;
    const toward = new THREE.Vector3(this.player.position.x - mother.position.x, 0, this.player.position.z - mother.position.z);
    if (toward.lengthSq() < 0.01) toward.set(0, 0, 1);
    toward.normalize();
    const surface = toward.clone().multiplyScalar(cfg.bodyRadius * 0.85).add(mother.position);
    this.spawnDeflectSpark(surface, toward);
    // B2-1 (2026-12-05): a dedicated clank; dedicatedClankSfx false (or newSfx false) = the stand-in low projectile_hit.
    if (cfg.dedicatedClankSfx && Config.audio.newSfx) this.playSfx('shellClank', { volume: 0.9, cooldown: cfg.closedHitInterval });
    else this.playSfx('projectileHit', { volume: 0.75, rate: 0.55, cooldown: cfg.closedHitInterval });
    if (!this.pursuerClosedHintShown && this.pursuerStats.closedHits >= cfg.closedHintAfterHits && source !== 'burst') {
      this.pursuerClosedHintShown = true;
      this.showMessage('殻が閉じていて効きにくい\n立ち止まって殻が開くのを待とう', 2.4);
    }
  }

  // A short fan of bright sparks bouncing off a hard surface in direction `dir` (horizontal, normalized).
  spawnDeflectSpark(position, dir) {
    const count = Math.max(1, Math.round(14 * Config.performance.particleMultiplier));
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = randRange(0.9, 1.6);
      positions[i * 3 + 2] = position.z;
      const out = randRange(3.5, 7);
      const spread = randRange(-0.6, 0.6) * out;
      velocities.push(new THREE.Vector3(dir.x * out + side.x * spread, randRange(1.5, 4), dir.z * out + side.z * spread));
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xf2f6ff, size: 0.3, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
    });
    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
    const duration = 0.3;
    this.effects.push({
      object: points,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const attr = geometry.getAttribute('position');
        for (let i = 0; i < count; i++) {
          attr.array[i * 3] += velocities[i].x * dt;
          attr.array[i * 3 + 1] += velocities[i].y * dt;
          attr.array[i * 3 + 2] += velocities[i].z * dt;
          velocities[i].y -= 9 * dt;
        }
        attr.needsUpdate = true;
        material.opacity = Math.max(0, 0.95 * effect.life / effect.duration);
        return effect.life > 0;
      }
    });
    this.spawnRingEffect(position, 1.4, 0xf2f6ff, 0.85, 0.22);
  }

  // An egg swallowed by the boss vanishes without dropping XP or items.
  consumeEggForBoss(egg) {
    egg.dead = true;
    this.scene.remove(egg.object);
    this.spawnParticleBurst(egg.position, 14, 0x9ff3ff, 1.1, 0.42, 0.7);
  }

  spawnThirstTether(mother, egg, duration) {
    const material = new THREE.MeshBasicMaterial({
      color: 0x7fe9ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 1, 6, 1, true), material);
    const droplets = [];
    const dropletGeometry = new THREE.SphereGeometry(0.34, 8, 6);
    for (let i = 0; i < 3; i++) droplets.push(new THREE.Mesh(dropletGeometry, material));
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x7fe9ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.6, Config.performance.effectSegments), ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    const group = new THREE.Group();
    group.add(beam, ring, ...droplets);
    group.renderOrder = 6;
    this.scene.add(group);
    const from = new THREE.Vector3();
    const to = new THREE.Vector3();
    const axis = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    this.effects.push({
      object: group,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        if (egg.dead) effect.life = Math.min(effect.life, 0.18);
        from.set(egg.position.x, 1.1, egg.position.z);
        to.set(mother.position.x, 2.6, mother.position.z);
        axis.subVectors(to, from);
        const length = axis.length();
        beam.position.copy(from).addScaledVector(axis, 0.5);
        beam.scale.set(1, length, 1);
        beam.quaternion.setFromUnitVectors(up, axis.normalize());
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        for (let i = 0; i < droplets.length; i++) {
          const s = (t * 3 + i / droplets.length) % 1;
          droplets[i].position.lerpVectors(from, to, s);
        }
        ring.position.set(egg.position.x, 0.22, egg.position.z);
        ring.scale.setScalar(1 - t * 0.35);
        const fade = Math.min(1, effect.life * 6, (effect.duration - effect.life) * 6);
        material.opacity = (0.45 + Math.sin(t * Math.PI * 12) * 0.2) * fade;
        ringMaterial.opacity = 0.8 * fade;
      }
    });
  }

  showMimicHint() {
    if (this.mimicHintShown) return;
    this.mimicHintShown = true;
    this.showMessage('脈の速い卵は擬態卵\n鳥で食べると動けなくなる。人間形態で撃とう', 3.2, MessagePriority.important);
  }

  onPlayerStunned(position, seconds) {
    this.mimicStuns += 1;
    this.mimicHintShown = true;
    this.spawnRingEffect(position, 3.6, 0xc58cff, 0.86, 0.5);
    this.spawnParticleBurst(position, 46, 0xb47aff, 4.2, 0.6, 0.7);
    this.playSfx('eggBreak', { volume: 0.86, cooldown: 0.1 });
    this.shake = Math.max(this.shake, 0.45);
    this.showMessage('擬態卵！ 動けない', seconds, MessagePriority.warning);
    if (Config.egg.mimic.stunMarker) this.spawnStunMarker(seconds);
  }

  onVineWindup() {
    this.vineStats.windups += 1;
    if (this.vineHintShown || this.player.form !== 'human') return;
    this.vineHintShown = true;
    this.showMessage('縛り蔓！ 緑の輪から出よう\n鳥形態なら地面のツタは届かない', 2.8);
  }

  spawnVineEruption(position, caught) {
    const group = createVineEruption(position);
    this.scene.add(group);
    const duration = caught ? 0.3 : 0.7;
    this.effects.push({
      object: group,
      life: duration + 0.1,
      duration,
      dispose: false,
      update(effect, dt) {
        effect.life -= dt;
        updateVineEruption(group, effect.duration + 0.1 - effect.life, effect.duration);
      }
    });
    this.spawnParticleBurst(position, 16, 0x8a6a3a, 1.4, 0.35);
    this.playSfx('eggBreak', { volume: caught ? 0.8 : 0.5, cooldown: 0.1 });
  }

  onPlayerBound(source) {
    this.vineStats.binds += 1;
    this.vineHintShown = true;
    this.vineBindVisual?.dispose();
    this.vineBindVisual = new VineBindVisual(this.scene, this.player.position, source.position);
    this.playVineVoice('bound');
    this.spawnParticleBurst(this.player.position, 22, 0x6fae45, 1.6, 0.4);
    this.shake = Math.max(this.shake, 0.4);
  }

  onBindMash(count) {
    this.vineStats.mashes += count;
    // 力む声は、前の声が終わってから少し間を空けて出す。
    if (!this.vineVoice || this.vineVoice.paused) this.playVineVoice('struggle', { cooldown: 2.2 });
    this.vineBindVisual?.struggle();
    this.hud.pulseBindMeter();
    this.playSfx('projectileHit', { volume: 0.35, cooldown: 0.06 });
    if (Math.random() < 0.5) this.spawnParticleBurst(this.player.position, 4, 0x6fae45, 0.9, 0.25);
  }

  playVineVoice(eventName, options = {}) {
    if (!Config.audio.vineVoices) return;
    this.vineVoice = this.playVoice(eventName, { volume: 0.9, ...options }) ?? this.vineVoice;
  }

  updateVineBind(dt) {
    const visual = this.vineBindVisual;
    if (!visual) return;
    const player = this.player;
    // 捕まったまま倒れたあとは、緩んでいたツタが締まり直す。
    const loosen = visual.holding
      ? visual.loosen * Math.exp(-dt * 4)
      : player.bindDuration > 0 ? clamp(1 - player.bindTimer / player.bindDuration, 0, 1) : 1;
    visual.update(dt, loosen);
  }

  // reason: 'mash' / 'timeout' / 'cut' / 'death' / 'end'
  onPlayerBindReleased(reason) {
    if (reason === 'mash') this.vineStats.mashEscapes += 1;
    else if (reason === 'cut') this.vineStats.cuts += 1;
    else if (reason === 'timeout') this.vineStats.timeouts += 1;
    // 叫び声（死亡）や、ほどけた声と重ならないように止める。
    this.vineVoice?.pause();
    this.vineVoice = null;
    if (reason !== 'death' && reason !== 'end') this.playVineVoice('escape');
    // 捕まったまま倒れたら、ツタは体に巻き付いたまま残す（Player.startLimpInVines）。
    if (reason === 'death' && this.vineBindVisual) {
      this.vineBindVisual.holding = true;
      return;
    }
    this.vineBindVisual?.dispose();
    this.vineBindVisual = null;
    if (reason === 'end') return;
    const position = this.player.position;
    this.spawnParticleBurst(position, 30, 0x9c7743, 2.2, 0.45);
    this.spawnParticleBurst(position, 14, 0x6fae45, 2.6, 0.5);
    this.spawnRingEffect(position, 2.4, 0xc8e98a, 0.6, 0.3);
    this.playSfx('eggBreak', { volume: 0.7, cooldown: 0.1 });
    if (reason === 'mash') this.showMessage('振りほどいた！', 0.9);
    else if (reason === 'cut') this.showMessage('ツタがほどけた', 0.9);
  }

  // 鳥形態のカメラは遠いので、足元の輪より目立つ印を頭上に回す。硬直が解けるまでプレイヤーに付いていく。
  spawnStunMarker(seconds) {
    const player = this.player;
    const group = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({
      color: 0xe2bcff, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, toneMapped: false, fog: false
    });
    const geometry = new THREE.OctahedronGeometry(0.75, 0);
    const count = 3;
    for (let i = 0; i < count; i++) {
      const gem = new THREE.Mesh(geometry, material);
      gem.userData.angle = (i / count) * Math.PI * 2;
      gem.renderOrder = 9;
      group.add(gem);
    }
    this.scene.add(group);
    this.effects.push({
      object: group,
      life: seconds,
      duration: seconds,
      update(effect, dt) {
        effect.life = Math.min(effect.life - dt, player.stunTimer);
        const spin = (effect.duration - effect.life) * 5.5;
        group.position.set(player.position.x, player.position.y + 5, player.position.z);
        for (const gem of group.children) {
          const angle = gem.userData.angle + spin;
          gem.position.set(Math.cos(angle) * 2.3, Math.sin(angle * 2) * 0.25, Math.sin(angle) * 2.3);
          gem.rotation.y = angle * 2;
        }
        material.opacity = 0.95 * Math.min(1, effect.life / 0.25);
      }
    });
  }

  spawnDiveWarning(position) {
    if (Math.floor(this.elapsed * 24) % 3 !== 0) return;
    this.spawnRingEffect(position, 1.9, 0xfff078, 0.32, 0.16);
  }

  spawnDiveImpact(position) {
    this.spawnRingEffect(position, 4.2, 0xfff3a0, 0.7, 0.28);
    this.spawnParticleBurst(position, 38, 0xfff3a0, 2.4, 0.34);
  }

  spawnHitSpark(position, color) {
    this.spawnParticleBurst(position, 12, color, 0.9, 0.18);
  }

  spawnEnemyDissolveEffect(position, type) {
    const texture = this.enemyDissolveDustTexture;
    const player = this.player;
    const showSprite = !player || horizontalDistanceSq(position, player.position) <= Config.performance.enemyLodDistance ** 2;
    if (showSprite && texture?.image) {
      const material = new THREE.SpriteMaterial({
        map: texture,
        color: 0xffffff,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
        blending: THREE.NormalBlending,
        toneMapped: false
      });
      const sprite = new THREE.Sprite(material);
      const size = type === 'spawner' ? 3.1 : type === 'guardian' ? 2.8 : 2.25;
      sprite.position.set(position.x, 0.85, position.z);
      sprite.scale.setScalar(size * 0.72);
      material.rotation = Math.random() * TAU;
      sprite.renderOrder = 6;
      this.scene.add(sprite);
      this.effects.push({
        object: sprite,
        life: 0.46,
        duration: 0.46,
        update(effect, dt) {
          effect.life -= dt;
          const t = clamp(1 - effect.life / effect.duration, 0, 1);
          sprite.scale.setScalar(size * (0.72 + t * 0.88));
          sprite.position.y = 0.85 + t * 0.42;
          material.opacity = 0.76 * (1 - t) ** 1.5;
        }
      });
    }
    this.spawnParticleBurst(position, type === 'spawner' ? 14 : 10, type === 'spawner' ? 0xffd6b3 : 0x93c5bb, 1.25, 0.38, 0.5);
    if (showSprite && this.feedbackFxEnabled) this.spawnKillShards(position, type);
  }

  spawnDust(position, color) {
    this.spawnParticleBurst(position, 18, color, 1.3, 0.34);
  }

  spawnRingEffect(position, radius, color, opacity, duration) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.32, Config.performance.effectSegments),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
    );
    mesh.position.set(position.x, 0.12, position.z);
    mesh.rotation.x = -Math.PI / 2;
    this.scene.add(mesh);
    this.effects.push({
      object: mesh,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = 1 - effect.life / effect.duration;
        mesh.scale.setScalar(Math.max(0.01, radius * t));
        mesh.material.opacity = Math.max(0, opacity * (1 - t));
      }
    });
  }

  // 予兆の輪: 最初から届く範囲いっぱいの大きさで出し、duration かけて濃くなる（広がりながら消える spawnRingEffect と違い、
  // 範囲の端が読める）。A26（2026-11-25）。
  spawnWarningRing(position, radius, color, opacity, duration, width = 0.35) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.05, radius - width), radius, Config.performance.effectSegments),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 0.2, side: THREE.DoubleSide, depthWrite: false })
    );
    mesh.position.set(position.x, 0.12, position.z);
    mesh.rotation.x = -Math.PI / 2;
    this.scene.add(mesh);
    this.effects.push({
      object: mesh,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const t = clamp(1 - effect.life / effect.duration, 0, 1);
        mesh.material.opacity = opacity * (0.2 + 0.8 * t * t);
      }
    });
  }

  spawnParticleBurst(position, count, color, radius, duration, opacity = 0.82) {
    count = Math.max(1, Math.round(count * Config.performance.particleMultiplier));
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = randRange(0.2, 1.4);
      positions[i * 3 + 2] = position.z;
      const angle = Math.random() * TAU;
      velocities.push(new THREE.Vector3(Math.sin(angle) * randRange(0.5, radius), randRange(0.8, 3.5), Math.cos(angle) * randRange(0.5, radius)));
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color, size: 0.12, transparent: true, opacity, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
    this.effects.push({
      object: points,
      life: duration,
      duration,
      update(effect, dt) {
        effect.life -= dt;
        const attr = geometry.getAttribute('position');
        for (let i = 0; i < count; i++) {
          attr.array[i * 3] += velocities[i].x * dt;
          attr.array[i * 3 + 1] += velocities[i].y * dt;
          attr.array[i * 3 + 2] += velocities[i].z * dt;
          velocities[i].y -= 5 * dt;
        }
        attr.needsUpdate = true;
        material.opacity = Math.max(0, opacity * effect.life / effect.duration);
      }
    });
  }

  updateEffects(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      effect.update(effect, dt);
      if (effect.life <= 0) {
        this.scene.remove(effect.object);
        if (effect.dispose !== false) this.disposeEffectObject(effect.object);
        this.effects.splice(i, 1);
      }
    }
  }

  disposeEffectObject(object) {
    const geometries = new Set();
    const materials = new Set();
    if (object.traverse) {
      object.traverse((child) => {
        if (child.geometry) geometries.add(child.geometry);
        const childMaterials = Array.isArray(child.material) ? child.material : [child.material];
        for (const material of childMaterials) {
          if (material) materials.add(material);
        }
      });
    } else {
      if (object.geometry) geometries.add(object.geometry);
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of objectMaterials) {
        if (material) materials.add(material);
      }
    }
    for (const geometry of geometries) geometry.dispose?.();
    for (const material of materials) material.dispose?.();
  }

  showLevelUp() {
    if (this.state !== 'playing') return;
    this.state = 'levelup';
    this.settleCamera();
    this.playSfx('levelUp', { volume: 0.85 });
    if (Config.audio.cueVoices) this.playVoice('levelUp', { volume: 0.8, cooldown: Config.audio.levelUpVoiceCooldown });
    this.hud.showLevelUp(pickUpgradeChoices(), (upgrade) => {
      this.playSfx('buttonConfirm', { volume: 0.75 });
      upgrade.apply(this);
      this.takenUpgrades.set(upgrade.id, (this.takenUpgrades.get(upgrade.id) ?? 0) + 1);
      this.state = 'playing';
      const gained = this.refreshSynergies();
      if (gained.length) this.showMessage(`相乗効果「${gained.map(entry => entry.title).join('」「')}」`, 2.4);
      else this.showMessage(upgrade.title);
    });
  }

  // A6: synergies between upgrades (Config.synergy, ?synergy=0 turns them off).
  get synergyConfig() {
    if (this._synergyConfig === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('synergy');
      const enabled = fromUrl === null ? Boolean(Config.synergy?.enabled) : fromUrl !== '0';
      this._synergyConfig = { ...Config.synergy, enabled };
    }
    return this._synergyConfig;
  }

  // A7: result-screen stats and the quick retry (Config.results, ?results=0 turns them off).
  get resultsConfig() {
    if (this._resultsConfig === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('results');
      const enabled = fromUrl === null ? Boolean(Config.results?.enabled) : fromUrl !== '0';
      this._resultsConfig = { ...Config.results, enabled };
    }
    return this._resultsConfig;
  }

  // B3-9: one line when HP first drops below Config.audio.lowHpVoiceRatio (at most once per lowHpVoiceCooldown seconds).
  tryLowHpVoice(ratioBefore, ratioAfter) {
    const { lowHpVoice, lowHpVoiceRatio, lowHpVoiceCooldown } = Config.audio;
    if (!lowHpVoice || !(ratioBefore >= lowHpVoiceRatio && ratioAfter < lowHpVoiceRatio)) return false;
    if (this.elapsed - (this.lastLowHpVoiceAt ?? -Infinity) < lowHpVoiceCooldown) return false;
    this.lastLowHpVoiceAt = this.elapsed;
    this.playVoice('lowHp', { volume: 0.95 });
    return true;
  }

  // B3-10 (2026-11-27): one line when hits keep coming (hurtStreakHits hits within hurtStreakWindow seconds), in place
  // of that hit's cry. On since 2026-12-01 (decided in the daily cycle); ?hurtStreakVoice=0 turns it off.
  tryHurtStreakVoice() {
    if (this._hurtStreakVoiceEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('hurtStreakVoice');
      this._hurtStreakVoiceEnabled = fromUrl === null ? Boolean(Config.audio.hurtStreakVoice) : fromUrl !== '0';
    }
    if (!this._hurtStreakVoiceEnabled) return false;
    const { hurtStreakHits, hurtStreakWindow, hurtStreakVoiceCooldown } = Config.audio;
    const hits = (this.recentHurtTimes ??= []);
    hits.push(this.elapsed);
    while (hits.length && this.elapsed - hits[0] > hurtStreakWindow) hits.shift();
    if (hits.length < hurtStreakHits) return false;
    if (this.elapsed - (this.lastHurtStreakVoiceAt ?? -Infinity) < hurtStreakVoiceCooldown) return false;
    this.lastHurtStreakVoiceAt = this.elapsed;
    hits.length = 0;
    this.playVoice('hurtStreak', { volume: 0.9, hold: true });
    return true;
  }

  // B3-11 (2026-12-15): one line when the player turns into a bird (not the fish form). Skipped within
  // Config.audio.birdFormVoiceCooldown seconds of the last one, or right after another line. ?birdFormVoice=0 turns it off.
  tryBirdFormVoice() {
    if (this._birdFormVoiceEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('birdFormVoice');
      this._birdFormVoiceEnabled = fromUrl === null ? Boolean(Config.audio.birdFormVoice) : fromUrl !== '0';
    }
    if (!this._birdFormVoiceEnabled) return false;
    if (this.elapsed - (this.lastBirdFormVoiceAt ?? -Infinity) < Config.audio.birdFormVoiceCooldown) return false;
    if (this.voiceOverlapGuard && this.elapsed - (this.lastLineVoiceAt ?? -Infinity) < Config.audio.voiceLineGap) return false;
    this.lastBirdFormVoiceAt = this.elapsed;
    this.birdFormVoiceCount = (this.birdFormVoiceCount ?? 0) + 1;
    this.playVoice('birdForm', { volume: 0.85 });
    return true;
  }

  // B3-10: one line when the burst becomes ready (gauge full and off cooldown). On since 2026-12-01;
  // ?burstReadyVoice=0 turns it off.
  updateBurstReadyVoice() {
    const player = this.player;
    if (!player || player.dead) return;
    const ready = player.burst >= Config.player.burstMax && player.burstCooldownTimer <= 0;
    const wasReady = this.wasBurstReady;
    this.wasBurstReady = ready;
    if (!ready) {
      this.burstReadyVoiceWaitUntil = null;
      return;
    }
    // Became ready this frame, or still waiting (2026-12-01) for another line (level up, boss cue...) to finish.
    if (wasReady === false) this.burstReadyVoiceWaitUntil = this.elapsed + (Config.audio.burstReadyVoiceWait ?? 0);
    if (this.burstReadyVoiceWaitUntil == null || this.elapsed > this.burstReadyVoiceWaitUntil) return;
    if (this._burstReadyVoiceEnabled === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('burstReadyVoice');
      this._burstReadyVoiceEnabled = fromUrl === null ? Boolean(Config.audio.burstReadyVoice) : fromUrl !== '0';
    }
    if (!this._burstReadyVoiceEnabled) {
      this.burstReadyVoiceWaitUntil = null;
      return;
    }
    if (this.elapsed - (this.lastBurstReadyVoiceAt ?? -Infinity) < Config.audio.burstReadyVoiceCooldown) {
      this.burstReadyVoiceWaitUntil = null;
      return;
    }
    if (this.voiceOverlapGuard && this.elapsed - (this.lastLineVoiceAt ?? -Infinity) < Config.audio.voiceLineGap) return;
    this.burstReadyVoiceWaitUntil = null;
    this.lastBurstReadyVoiceAt = this.elapsed;
    this.playVoice('burstReady', { volume: 0.85, hold: true });
  }

  // B3-10 (2026-12-01): Config.audio.voiceOverlapGuard, ?voiceGuard=0 turns it off.
  get voiceOverlapGuard() {
    if (this._voiceOverlapGuard === undefined) {
      const fromUrl = new URLSearchParams(window.location.search).get('voiceGuard');
      this._voiceOverlapGuard = fromUrl === null ? Boolean(Config.audio.voiceOverlapGuard) : fromUrl !== '0';
    }
    return this._voiceOverlapGuard;
  }

  onEnemyKilled() {
    recordKill(this.runStats, this.elapsed, this.resultsConfig.streakWindow);
  }

  hasSynergy(id) {
    return this.synergies.has(id);
  }

  // Recomputes the active synergies from the player's stats and returns the ones that just switched on.
  refreshSynergies() {
    const before = this.synergies;
    this.synergies = new Set(activeSynergies(this.player, this.synergyConfig));
    const gained = this.synergyConfig.list.filter(entry => this.synergies.has(entry.id) && !before.has(entry.id));
    for (const entry of gained) this.synergyStats.activated.push({ id: entry.id, at: Math.round(this.elapsed ?? 0) });
    return gained;
  }

  showMessage(text, seconds = 1.25, priority = MessagePriority.normal) {
    return this.hud.showMessage(text, seconds, priority);
  }

  // Applies the upgrades chosen on clearing earlier chapters and returns how many were applied.
  applyCarryOver() {
    if (!Config.carryOver.enabled) return 0;
    let count = 0;
    for (const entry of startCarryOver(this.stageId, this.characterId)) {
      const upgrade = getUpgrade(entry.upgradeId);
      const reward = getChapterReward(entry.chapter, entry.rewardId);
      for (const item of [upgrade, reward]) {
        if (!item) continue;
        item.apply(this);
        count++;
      }
    }
    return count;
  }

  // Choices shown on the result screen after clearing a chapter that has a next one.
  getCarryOverOptions() {
    if (!Config.carryOver.enabled || !this.outcome?.victory || isFinalChapter(this.stageId)) return null;
    return {
      upgrades: [...this.takenUpgrades].map(([id, count]) => ({ ...getUpgrade(id), count })).filter(upgrade => upgrade.id),
      rewards: ChapterRewards[this.stageId] ?? [],
      choice: this.carryChoice ?? {}
    };
  }

  chooseCarryOver(kind, id) {
    this.carryChoice = { ...this.carryChoice, [kind === 'upgrade' ? 'upgradeId' : 'rewardId']: id };
    saveCarryOver(this.stageId, this.characterId, this.carryChoice);
  }

  startPlayerDeath(duration) {
    if (this.outcome) return;
    this.state = 'dying';
    this.runStats.endedAt ??= this.elapsed;
    this.deathWorldActive = true;
    this.deathElapsed = 0;
    this.deathBlackoutStarted = false;
    this.deathTimer = Math.max(0.45, duration);
    this.hint = '';
    this.hintTimer = 0;
    this.hud.showDeathBlackout(false);
    this.clearProjectiles();
  }

  finish(victory, body) {
    if (this.outcome || (victory && this.player?.dead)) return;
    this.player?.releaseBind('end');
    this.outcome = { victory, body: victory ? CHAPTER_RESULTS[this.stageId] ?? body : body };
    this.runStats.endedAt ??= this.elapsed;
    this.state = 'result';
    this.hud.hideLevelUp();
    this.deathWorldActive = !victory && this.player?.dead === true;
    if (!this.deathWorldActive) this.hud.showDeathBlackout(false);
    this.settleCamera();
    if (victory) {
      if (isFinalChapter(this.stageId)) clearProgress();
      else saveProgress(this.stageId + 1, this.characterId);
      this.replayAftermath();
    } else {
      this.hud.showResult(victory, this.outcome.body);
    }
  }

  // ゲームは再読み込みで作り直すため、次に始める章を渡してからページを読み直す。
  // A retry after a defeat skips the pre-sortie dialogue (Config.results.quickRetry).
  launchChapter(stageId) {
    const retry = stageId === this.stageId && !this.outcome?.victory && this.resultsConfig.enabled && this.resultsConfig.quickRetry;
    requestLaunch(stageId, this.characterId, undefined, { retry });
    window.location.reload();
  }

  replayAftermath() {
    if (!this.outcome?.victory || storyPlayer.active) return;
    const scene = createAftermath(this.characterId, this.stageId);
    if (!scene) return;
    this.state = 'story';
    this.hud.result.classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    showStory(scene, () => {
      this.state = 'result';
      document.getElementById('hud').classList.remove('hidden');
      this.hud.showResult(this.outcome.victory, this.outcome.body);
    }, storyTrackKey({ finalAftermath: isFinalChapter(this.stageId) }));
  }

  createBgm() {
    if (music) return null;
    const audio = new Audio(BGM_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = Config.audio.bgmVolume;
    return audio;
  }

  createSfxPlayers() {
    const sfx = {};
    for (const [name, url] of Object.entries(SFX_URLS)) {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = Config.audio.sfxVolume;
      sfx[name] = audio;
    }
    return sfx;
  }

  createVoicePlayers() {
    const voices = {};
    for (const [characterId, groups] of Object.entries(VOICE_URLS)) {
      voices[characterId] = {};
      for (const [eventName, urls] of Object.entries(groups)) {
        voices[characterId][eventName] = urls.map((url) => {
          const audio = new Audio(url);
          audio.preload = 'auto';
          audio.volume = Config.audio.voiceVolume;
          return audio;
        });
      }
    }
    return voices;
  }

  // An enemy's death cry on top of the enemy_die pop. Each family has its own cooldown so a crowd does not drown the mix.
  playEnemyCry(type) {
    if (!ENEMY_CRIES_ON) return;
    const key = enemyCryKey(type);
    if (!key) return;
    this.playSfx(key, { volume: Config.audio.enemyCryVolume, cooldown: Config.audio.enemyCryCooldown });
  }

  playSfx(name, options = {}) {
    const base = this.sfx?.[name];
    if (!base) return;
    const cooldown = options.cooldown ?? 0;
    const lastPlayed = this.sfxLastPlayed.get(name) ?? -Infinity;
    if (cooldown > 0 && this.elapsed - lastPlayed < cooldown) return;
    this.sfxLastPlayed.set(name, this.elapsed);
    try {
      const audio = base.paused ? base : base.cloneNode(true);
      if (audio !== base) {
        this.activeSfx.add(audio);
        audio.addEventListener('ended', () => this.activeSfx.delete(audio), { once: true });
      }
      audio.volume = clamp(Config.audio.sfxVolume * (options.volume ?? 1), 0, 1);
      // rate < 1 plays lower and slower (pitch follows the speed), e.g. a dull clank from projectile_hit (A50).
      audio.preservesPitch = false;
      audio.playbackRate = options.rate ?? 1;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (audio !== base) this.activeSfx.delete(audio);
        });
      }
    } catch {
      // SFX playback can be blocked before the first user gesture.
    }
  }

  playVoice(eventName, options = {}) {
    const list = this.voices?.[this.characterId]?.[eventName];
    if (!list?.length) return;
    // B3-10 (2026-12-01): keep the burst-ready / hurt-streak lines from being talked over (Config.audio.voiceOverlapGuard).
    // The burst-ready line is the least important one: any other line (burst, level up, boss cue...) cuts it short.
    const held = this.heldVoice;
    if (held && this.voiceOverlapGuard) {
      if (held.audio.paused || held.audio.ended) this.heldVoice = null;
      else if (eventName === 'hit' && held.event === 'hurtStreak') return;
      else if (eventName !== 'hit' && held.event === 'burstReady') {
        held.audio.pause();
        this.heldVoice = null;
      }
    }
    const cooldownKey = `voice:${this.characterId}:${eventName}`;
    const cooldown = options.cooldown ?? 0;
    const lastPlayed = this.sfxLastPlayed.get(cooldownKey) ?? -Infinity;
    if (cooldown > 0 && this.elapsed - lastPlayed < cooldown) return;
    this.sfxLastPlayed.set(cooldownKey, this.elapsed);
    const base = list[Math.floor(Math.random() * list.length)];
    try {
      const audio = base.paused ? base : base.cloneNode(true);
      if (audio !== base) {
        this.activeSfx.add(audio);
        audio.addEventListener('ended', () => this.activeSfx.delete(audio), { once: true });
      }
      audio.volume = clamp(Config.audio.voiceVolume * (options.volume ?? 1), 0, 1);
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (audio !== base) this.activeSfx.delete(audio);
        });
      }
      if (eventName !== 'hit') this.lastLineVoiceAt = this.elapsed;
      if (options.hold) this.heldVoice = { audio, event: eventName };
      return audio;
    } catch {
      // Voice playback can be blocked before the first user gesture.
    }
    return null;
  }

  // The last line waits for the dying scream to finish so the two never overlap; it keeps playing over the result screen.
  playDeathVoices() {
    const scream = this.playVoice('dying', { volume: 0.92, cooldown: 10 });
    if (!Config.audio.battleVoices) return;
    const playLastLine = () => window.setTimeout(() => this.playVoice('death', { volume: 0.92 }), Config.audio.deathVoiceGap * 1000);
    if (scream && !scream.ended) scream.addEventListener('ended', playLastLine, { once: true });
    else playLastLine();
  }

  updateBgmState() {
    if (music) {
      this.updateMusic();
      return;
    }
    if (!this.bgm) return;
    if (BGM_ACTIVE_STATES.has(this.state)) {
      this.tryPlayBgm();
    } else {
      this.pauseBgm();
    }
  }

  // Scene tracks: battle (land or water), the boss track once the boss is out, silence after a defeat.
  // Story scenes pick their own track through showStory(); a won result keeps it playing.
  updateMusic() {
    if (this.state === 'paused') {
      music.suspend();
    } else if (BGM_ACTIVE_STATES.has(this.state)) {
      music.play(battleTrackKey({ terrain: this.stage?.terrain, bossActive: this.motherSpawned && !this.outcome }));
    } else if (this.state === 'result' && !this.outcome?.victory) {
      music.play(null);
    }
  }

  tryPlayBgm() {
    if (!this.bgm || !this.bgm.paused || this.bgmPlayPending || this.bgmAwaitingGesture) return;
    try {
      this.bgmPlayPending = true;
      this.bgm.volume = Config.audio.bgmVolume;
      const playPromise = this.bgm.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.bgmPlayPending = false;
            this.removeBgmUnlockListeners();
          })
          .catch(() => {
            this.bgmPlayPending = false;
            if (BGM_ACTIVE_STATES.has(this.state)) {
              this.bgmAwaitingGesture = true;
              this.installBgmUnlockListeners();
            }
          });
      } else {
        this.bgmPlayPending = false;
      }
    } catch {
      this.bgmPlayPending = false;
      if (BGM_ACTIVE_STATES.has(this.state)) {
        this.bgmAwaitingGesture = true;
        this.installBgmUnlockListeners();
      }
    }
  }

  pauseBgm() {
    if (!this.bgm) return;
    if (!this.bgm.paused) this.bgm.pause();
    this.bgmAwaitingGesture = false;
    this.removeBgmUnlockListeners();
  }

  installBgmUnlockListeners() {
    if (this.bgmUnlockInstalled) return;
    this.bgmUnlockInstalled = true;
    window.addEventListener('pointerdown', this.bgmUnlockHandler, { once: true });
    window.addEventListener('keydown', this.bgmUnlockHandler, { once: true });
  }

  removeBgmUnlockListeners() {
    if (!this.bgmUnlockInstalled) return;
    this.bgmUnlockInstalled = false;
    window.removeEventListener('pointerdown', this.bgmUnlockHandler);
    window.removeEventListener('keydown', this.bgmUnlockHandler);
  }

  playBurstSound() {
    this.playSfx('burstFire', { volume: 0.9 });
    this.playSfx('burstSpread', { volume: 0.85 });
  }
}

const storyPlayer = new StoryPlayer();
const music = Config.audio.bgmSet && new URLSearchParams(window.location.search).get('bgmSet') !== '0'
  ? new MusicPlayer({ urls: MUSIC_URLS, volume: Config.audio.bgmVolume, fadeSeconds: Config.audio.bgmFadeSeconds })
  : null;
// Dev builds and ?debug expose the player so a check can read which track is up (window.__music.current).
if (DEBUG_ENABLED && music) window.__music = music;

// Plays a story scene with its track (the story track, or the ending for the final chapter's aftermath).
function showStory(scene, onDone, musicKey = storyTrackKey()) {
  music?.play(musicKey);
  storyPlayer.show(scene, onDone);
}
storyPlayer.onPageTurn = () => playMenuSfx('textAdvance', 0.5);
const forecastCard = new ForecastCard();

// 出撃前会話 → 朝の孵化予報（Config.forecast.enabled） → 戦闘。
function showBriefingThenStart(characterId, stageId) {
  showStory(createBriefing(characterId, stageId), () => {
    if (!Config.forecast.enabled) {
      startGameWithCharacter(characterId);
      return;
    }
    forecastCard.show(buildForecast(getStage(stageId)), () => startGameWithCharacter(characterId));
  });
}

function handleStoryGamepad(input) {
  if (storyPlayer.logOpen) {
    handleGamepadMenu(input, storyPlayer.query('.story-log'), () => storyPlayer.toggleLog());
  } else {
    handleGamepadMenu(input, storyPlayer.root);
  }
}

function startGameWithCharacter(characterId) {
  if (activeGame) return;
  const option = CHARACTER_OPTIONS[characterId] ?? CHARACTER_OPTIONS.tsukimi;
  Config.visuals.playerModel = option.playerModel;
  document.getElementById('characterSelect')?.classList.add('hidden');
  document.getElementById('hud')?.classList.remove('hidden');
  activeGame = new Game(characterId, selectedStageId);
}

function setupCharacterSelect() {
  const characterSelect = document.getElementById('characterSelect');
  const debugStageSelect = document.getElementById('debugStageSelect');
  const stageButtons = [...document.querySelectorAll('[data-stage-id]')];
  const buttons = [...document.querySelectorAll('[data-character]')];
  const confirmButton = document.getElementById('characterConfirm');
  const selectionSummary = document.getElementById('characterSelectionSummary');
  let selectedCharacterId = 'tsukimi';
  buttons.forEach((button) => {
    const portrait = button.querySelector('.character-art');
    if (portrait) portrait.src = getCharacterPortrait(button.dataset.character, 'normal');
  });
  if (!characterSelect || buttons.length === 0) {
    startGameWithCharacter('tsukimi');
    return;
  }

  const selectCharacter = (characterId) => {
    const selected = buttons.find(button => button.dataset.character === characterId);
    if (!selected) return;
    selectedCharacterId = characterId;
    for (const button of buttons) {
      const active = button === selected;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    }
    const name = selected.querySelector('.character-name')?.textContent ?? '';
    const role = selected.querySelector('.character-role')?.textContent ?? '';
    selectionSummary.textContent = `${name}を選択中。${role}。`;
    confirmButton.textContent = `${name}で出撃`;
  };

  const updateDebugStageSelection = () => {
    stageButtons.forEach((button) => {
      const selected = Number(button.dataset.stageId) === selectedStageId;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-checked', String(selected));
    });
  };
  const setDebugStageSelectOpen = (open) => {
    if (!debugStageSelect) return;
    debugStageSelect.classList.toggle('hidden', !open);
    debugStageSelect.setAttribute('aria-hidden', String(!open));
    if (open) {
      updateDebugStageSelection();
      stageButtons.find((button) => Number(button.dataset.stageId) === selectedStageId)?.focus();
    } else {
      characterSelect.querySelector(`[data-character="${selectedCharacterId}"]`)?.focus();
    }
  };

  window.addEventListener('keydown', (event) => {
    const characterSelectActive = !characterSelect.classList.contains('hidden');
    const tutorialActive = !document.getElementById('tutorial')?.classList.contains('hidden');
    if (!characterSelectActive || tutorialActive) return;
    if (DEBUG_ENABLED && event.code === DEBUG_KEY) {
      event.preventDefault();
      setDebugStageSelectOpen(debugStageSelect?.classList.contains('hidden'));
    } else if (event.code === 'Escape' && !debugStageSelect?.classList.contains('hidden')) {
      event.preventDefault();
      setDebugStageSelectOpen(false);
    }
  });

  stageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedStageId = Number(button.dataset.stageId) || 1;
      const confirm = new Audio(SFX_URLS.buttonConfirm);
      confirm.volume = Config.audio.sfxVolume * 0.75;
      confirm.play()?.catch?.(() => {});
      setDebugStageSelectOpen(false);
    });
  });

  buttons.forEach((button) => {
    button.addEventListener('focus', () => selectCharacter(button.dataset.character));
    button.addEventListener('click', () => {
      selectCharacter(button.dataset.character);
      confirmButton.focus();
    });
  });
  confirmButton.addEventListener('click', () => {
    if (activeGame || storyPlayer.active || forecastCard.active) return;
    const confirm = new Audio(SFX_URLS.buttonConfirm);
    confirm.volume = Config.audio.sfxVolume * 0.75;
    confirm.play()?.catch?.(() => {});
    buttons.forEach(button => { button.disabled = true; });
    confirmButton.disabled = true;
    characterSelect.classList.add('hidden');
    showBriefingThenStart(selectedCharacterId, selectedStageId);
  });
  document.getElementById('tutorialButton')?.addEventListener('click', () => {
    getTutorialGuide().show(() => {
      characterSelect.querySelector(`[data-character="${selectedCharacterId}"]`)?.focus();
    });
  });
}

// 章の出撃前会話を再生してから戦闘を始める。キャラクター選択は第1章の最初だけ。
function beginChapter(characterId, stageId) {
  selectedStageId = stageId;
  document.getElementById('titleScreen')?.classList.add('hidden');
  document.getElementById('characterSelect')?.classList.add('hidden');
  showBriefingThenStart(characterId, stageId);
}

function setupTitleScreen() {
  const titleScreen = document.getElementById('titleScreen');
  const characterSelect = document.getElementById('characterSelect');
  const startButton = document.getElementById('titleStartButton');
  const continueButton = document.getElementById('titleContinueButton');
  if (!titleScreen || !characterSelect || !startButton) return;
  const launch = takeLaunchRequest();
  if (launch) {
    if (launch.retry) {
      selectedStageId = launch.chapter;
      titleScreen.classList.add('hidden');
      characterSelect.classList.add('hidden');
      startGameWithCharacter(launch.characterId);
      return;
    }
    beginChapter(launch.characterId, launch.chapter);
    return;
  }
  music?.play('title');
  const progress = loadProgress();
  if (progress && continueButton) {
    const stage = getStage(progress.chapter);
    continueButton.textContent = `つづきから（${stage.label}）`;
    continueButton.classList.remove('hidden');
    continueButton.addEventListener('click', () => {
      const confirm = new Audio(SFX_URLS.buttonConfirm);
      confirm.volume = Config.audio.sfxVolume * 0.75;
      confirm.play()?.catch?.(() => {});
      beginChapter(progress.characterId, progress.chapter);
    });
  }
  startButton.addEventListener('click', () => {
    selectedStageId = 1;
    const confirm = new Audio(SFX_URLS.buttonConfirm);
    confirm.volume = Config.audio.sfxVolume * 0.75;
    confirm.play()?.catch?.(() => {});
    titleScreen.classList.add('hidden');
    showStory(PROLOGUE, () => {
      music?.play('title');
      characterSelect.classList.remove('hidden');
      characterSelect.querySelector('[data-character="tsukimi"]')?.focus({ preventScroll: true });
    });
  });
  (progress && continueButton ? continueButton : startButton).focus();
}

setupCharacterSelect();
setupTitleScreen();

function updatePreGamepadMenus() {
  if (activeGame) return;
  appInput.beginFrame();
  const titleScreen = document.getElementById('titleScreen');
  const characterSelect = document.getElementById('characterSelect');
  const debugStageSelect = document.getElementById('debugStageSelect');
  const tutorial = document.getElementById('tutorial');
  if (storyPlayer.active) {
    handleStoryGamepad(appInput);
  } else if (forecastCard.active) {
    handleGamepadMenu(appInput, forecastCard.root);
  } else if (tutorial && !tutorial.classList.contains('hidden')) {
    handleGamepadMenu(appInput, tutorial, () => getTutorialGuide().finish());
  } else if (debugStageSelect && !debugStageSelect.classList.contains('hidden')) {
    handleGamepadMenu(appInput, debugStageSelect, () => {
      debugStageSelect.classList.add('hidden');
      debugStageSelect.setAttribute('aria-hidden', 'true');
      characterSelect?.querySelector('.character-card.selected')?.focus();
    });
  } else if (characterSelect && !characterSelect.classList.contains('hidden')) {
    handleGamepadMenu(appInput, characterSelect);
  } else if (titleScreen && !titleScreen.classList.contains('hidden')) {
    handleGamepadMenu(appInput, titleScreen);
  }
  appInput.endFrame();
  if (!activeGame) requestAnimationFrame(updatePreGamepadMenus);
}

requestAnimationFrame(updatePreGamepadMenus);
