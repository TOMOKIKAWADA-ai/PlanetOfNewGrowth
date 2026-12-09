import { horizontalDistanceSq } from './math.js';

// A52: which eggs a cry hatches on the spot. Only near the player (so the cause is on screen), only mature eggs
// inside the cry's ring (closest to the crier first), and never more than hatchMaxAlive such enemies alive at once.
export function pickCryHatchEggs({ eggs, enemies, crierPosition, playerPosition, cfg, enemyMax }) {
  if (!(cfg.hatchCount > 0)) return [];
  if (horizontalDistanceSq(crierPosition, playerPosition) > cfg.hatchPlayerRange ** 2) return [];
  let called = 0;
  for (const enemy of enemies) if (!enemy.dead && enemy.calledByCrier) called++;
  const room = Math.min(cfg.hatchCount, cfg.hatchMaxAlive - called, enemyMax - enemies.length);
  if (room <= 0) return [];
  const radiusSq = cfg.cryRadius ** 2;
  return eggs
    .filter((egg) => !egg.dead && !egg.isMother && egg.mature && horizontalDistanceSq(crierPosition, egg.position) <= radiusSq)
    .sort((a, b) => horizontalDistanceSq(crierPosition, a.position) - horizontalDistanceSq(crierPosition, b.position))
    .slice(0, room);
}
