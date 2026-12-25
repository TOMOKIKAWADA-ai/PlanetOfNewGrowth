import { Vector3 } from 'three';

// Small screen-space marks stay legible when the bird camera pulls back.
// Draw after the 3D scene, behind the HUD. Never create hit targets.
const glyphs = {
  shooter: ['▲', '#ffb1da'], sniper: ['✚', '#ff87bc'], spawner: ['◆', '#bfabff'],
  guardian: ['■', '#a3dbff'], vine: ['✳', '#9aff89'], swarmbird: ['∨', '#ffad55'],
  hand: ['✋︎', '#ffa880'], rootsucker: ['✳', '#ffcb78'], splitshell: ['◈', '#fff'],
  crier: ['♪', '#e3adff'], footprint: ['⁝', '#8cfff5'], dragonfly: ['×', '#ffc68d'],
  frog: ['▲', '#a1f790'], tadpole: ['•', '#80edff'], dragonflyLarva: ['◇', '#80edff']
};
const ground = ['•', '#fff0d7'];
const hunting = ['▼', '#ff5445'];
const egg = ['○', '#ffe888'];
const blockedEgg = ['◷', '#ffb53d'];

export class FlightMarkers {
  constructor(canvas) {
    this.layer = document.createElement('canvas');
    this.layer.className = 'flight-markers';
    this.layer.setAttribute('aria-hidden', 'true');
    this.layer.hidden = true;
    canvas.after(this.layer);
    this.ctx = this.layer.getContext('2d');
    this.point = new Vector3();
  }

  draw({ player, camera, eggs, enemies, state, canvas }) {
    const { layer, ctx } = this;
    if (!ctx || state !== 'playing' || !player) {
      layer.hidden = true;
      return;
    }
    const flying = player.form === 'bird';
    if (!flying && !eggs.some(e => e.hatchBlocked && !e.dead)) {
      layer.hidden = true;
      return;
    }
    layer.hidden = false;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;
    const mark = (object, [icon, color]) => {
      const p = this.point.copy(object.position).project(camera);
      if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1) return;
      const x = Math.round((1 + p.x) * w / 2);
      const y = Math.round((1 - p.y) * h / 2) - (flying ? 10 : 25);
      ctx.strokeStyle = '#161421';
      ctx.fillStyle = color;
      ctx.strokeText(icon, x, y);
      ctx.fillText(icon, x, y);
    };
    ctx.font = 'bold 12px sans-serif';
    if (flying) for (const e of enemies) {
      if (!e.dead && !e.burrowed && e.swarm?.mode !== 'hunt') mark(e, glyphs[e.type] ?? ground);
    }
    ctx.font = 'bold 15px sans-serif';
    for (const e of eggs) {
      if (!e.dead && !e.isMother && (flying || e.hatchBlocked)) mark(e, e.hatchBlocked ? blockedEgg : egg);
    }
    if (flying) for (const e of enemies) {
      if (!e.dead && e.swarm?.mode === 'hunt') mark(e, hunting);
    }
  }
}
