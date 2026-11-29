// Enemy death cries (2026-11-29, made with Magnific / ElevenLabs sound effects).
// Each enemy type belongs to one family that shares a cry; the cry plays on top of the usual enemy_die pop.
// Config.audio.enemyCries = false (or ?enemyCries=0) turns them off, as before.

export const ENEMY_CRY_FAMILIES = {
  chaser: 'cryChaser',
  shooter: 'cryShooter',
  guardian: 'cryGuardian',
  splitshell: 'cryGuardian',
  spawner: 'crySpawner',
  crier: 'crySpawner',
  sniper: 'crySniper',
  dragonfly: 'cryFlyer',
  swarmbird: 'cryFlyer',
  frog: 'cryFrog',
  tadpole: 'cryWater',
  dragonflyLarva: 'cryWater',
  vine: 'cryPlant',
  rootsucker: 'cryPlant',
  hand: 'cryGhost',
  footprint: 'cryGhost',
  shadow: 'cryGhost'
};

// The SFX name for an enemy type's death cry, or null when the type has none.
export function enemyCryKey(type) {
  return ENEMY_CRY_FAMILIES[type] ?? null;
}
