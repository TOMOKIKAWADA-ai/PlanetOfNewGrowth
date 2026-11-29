// Enemies killed by a burst skill fly off (2026-11-29, user: 「バーストで敵を倒したら吹っ飛ぶようにする」).
// The corpse is thrown away from the burst's origin, tumbles, bounces once and sinks into the ground.
// Config.enemy.burstLaunch.enabled = false (or ?burstLaunch=0) keeps the old death in place.

// Starting velocity: away from `from` (the player or the slash point) on the ground plane, plus an upward kick.
// Heavy enemies fly lower and shorter. `rand` returns 0..1 (Math.random by default).
export function launchVelocity({ from, to, cfg, heavy = false, rand = Math.random }) {
  let dx = to.x - (from?.x ?? to.x);
  let dz = to.z - (from?.z ?? to.z);
  let length = Math.hypot(dx, dz);
  if (length < 1e-4) {
    const angle = rand() * Math.PI * 2;
    dx = Math.cos(angle);
    dz = Math.sin(angle);
    length = 1;
  }
  const scale = heavy ? cfg.heavyScale : 1;
  const speed = (cfg.speedMin + (cfg.speedMax - cfg.speedMin) * rand()) * scale;
  const up = (cfg.upMin + (cfg.upMax - cfg.upMin) * rand()) * scale;
  return { x: (dx / length) * speed, y: up, z: (dz / length) * speed };
}

// One step of the flight. state = { x, y, z, vx, vy, vz, bounces, landed }.
// It falls under gravity; on the first touch of the ground it bounces with `bounce` of its speed,
// on the second it stops (landed = true).
export function stepLaunch(state, dt, cfg) {
  if (state.landed) return state;
  state.vy -= cfg.gravity * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  state.z += state.vz * dt;
  if (state.y <= 0 && state.vy < 0) {
    state.y = 0;
    if (state.bounces < 1) {
      state.bounces += 1;
      state.vy = -state.vy * cfg.bounce;
      state.vx *= cfg.bounce;
      state.vz *= cfg.bounce;
    } else {
      state.landed = true;
      state.vx = 0;
      state.vy = 0;
      state.vz = 0;
    }
  }
  return state;
}
