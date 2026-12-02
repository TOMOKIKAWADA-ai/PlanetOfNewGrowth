import * as THREE from 'three';
import { Config } from './config.js';
import { lerp, smooth01 } from './math.js';

// A49: how far (x, z) the camera's look point should move from the player toward a point of interest.
// Returns { x: 0, z: 0 } when there is no point or it is out of range.
export function focusOffset(player, point, cfg = Config.camera.stunFocus) {
  if (!cfg?.enabled || !player || !point) return { x: 0, z: 0 };
  const dx = point.x - player.x;
  const dz = point.z - player.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-6 || dist > cfg.range) return { x: 0, z: 0 };
  const len = Math.min(dist * cfg.ratio, cfg.maxOffset);
  return { x: (dx / dist) * len, z: (dz / dist) * len };
}

export class CameraRig {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;
    this.mode = 'human';
    this.from = { ...Config.camera.human };
    this.to = { ...Config.camera.human };
    this.current = { ...Config.camera.human };
    this.timer = Config.camera.transitionSeconds;
    this.shakeOffset = new THREE.Vector3();
    // A49: a point the camera leans toward (null = centre the player), and the eased offset in use now.
    this.focusPoint = null;
    this.focusOffset = { x: 0, z: 0 };
  }

  startTransition(mode) {
    this.mode = mode;
    this.from = { ...this.current };
    this.to = { ...(Config.camera[mode] ?? Config.camera.human) };
    this.timer = 0;
  }

  setFocusPoint(point) {
    this.focusPoint = point ?? null;
  }

  update(dt, shake = 0) {
    this.timer = Math.min(Config.camera.transitionSeconds, this.timer + dt);
    const t = smooth01(this.timer / Config.camera.transitionSeconds);
    this.current.height = lerp(this.from.height, this.to.height, t);
    this.current.distance = lerp(this.from.distance, this.to.distance, t);
    this.current.fov = lerp(this.from.fov, this.to.fov, t);
    this.current.pitch = lerp(this.from.pitch, this.to.pitch, t);
    const portraitScale = this.camera.aspect < 0.85
      ? Math.min(1.6, 0.85 / this.camera.aspect)
      : 1;
    const targetFov = Math.min(80, this.current.fov * portraitScale);
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 8);
    this.camera.updateProjectionMatrix();

    const target = this.player.position;
    const wanted = this.mode === 'bird' ? { x: 0, z: 0 } : focusOffset(target, this.focusPoint);
    const ease = Math.min(1, dt * (Config.camera.stunFocus?.rate ?? 3));
    this.focusOffset.x += (wanted.x - this.focusOffset.x) * ease;
    this.focusOffset.z += (wanted.z - this.focusOffset.z) * ease;
    const lookX = target.x + this.focusOffset.x;
    const lookZ = target.z + this.focusOffset.z;
    const focusY = target.y + Config.visuals.playerModelHeight * 0.48;
    const distance = this.current.distance;
    const z = Math.cos(this.current.pitch) * distance;
    const y = Math.sin(this.current.pitch) * distance + this.current.height;
    this.camera.position.set(lookX, focusY + y, lookZ + z);
    if (shake > 0.001) {
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake * 0.5;
      this.camera.position.z += (Math.random() - 0.5) * shake;
    }
    this.camera.lookAt(lookX, focusY, lookZ);
  }
}
