// A30（2026-12-20）: 吸水根が孵ってよい卵か。hatchNearPlayer が 0 より大きいときは、プレイヤーから
// その距離の中の卵だけが吸水根になる（遠くで孵って誰も踏まない円が、同時に出られる数をふさがないように）。
// 0 なら前のとおり、どこの卵からでも孵る。
export function canHatchRootsuckerAt(eggPosition, playerPosition, hatchNearPlayer) {
  if (!(hatchNearPlayer > 0)) return true;
  if (!eggPosition || !playerPosition) return false;
  const dx = eggPosition.x - playerPosition.x;
  const dz = eggPosition.z - playerPosition.z;
  return dx * dx + dz * dz <= hatchNearPlayer * hatchNearPlayer;
}
