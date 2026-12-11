import * as THREE from 'three';

// B1-6 の続き（2026-12-11）: 水の章の睡蓮の葉と浅瀬の小石。生成ツールを使わず、Three.js の形だけで作る。
// 葉は水面のすぐ上に浮かべ、ゆっくり回る。小石は水際の浅い所に沈め、頭だけ水面から出す。

const TAU = Math.PI * 2;

// 切れ込み（扇の欠け）のある円い葉。中心が少し低く、縁が少し反る。
export function createLilyPadGeometry({ radius = 0.5, notch = 0.42, segments = 20 } = {}) {
  const positions = [0, -0.012, 0];
  const colors = [];
  const center = new THREE.Color(0x56763f);
  const rim = new THREE.Color(0x34512c);
  colors.push(center.r, center.g, center.b);
  const start = notch * 0.5;
  const span = TAU - notch;
  for (let ring = 1; ring <= 2; ring++) {
    const r = radius * (ring === 1 ? 0.55 : 1);
    const lift = ring === 1 ? -0.004 : 0.012;
    const color = ring === 1 ? center.clone().lerp(rim, 0.45) : rim;
    for (let i = 0; i <= segments; i++) {
      const angle = start + span * (i / segments);
      positions.push(Math.cos(angle) * r, lift, Math.sin(angle) * r);
      // 葉脈のように、放射状に明暗を少し交互にする。
      const vein = i % 2 === 0 ? 1 : 0.84;
      colors.push(color.r * vein, color.g * vein, color.b * vein);
    }
  }
  const indices = [];
  const ringStart = (ring) => 1 + (ring - 1) * (segments + 1);
  for (let i = 0; i < segments; i++) {
    indices.push(0, ringStart(1) + i + 1, ringStart(1) + i);
    const a = ringStart(1) + i;
    const b = ringStart(2) + i;
    indices.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // 上から見る絵なので、法線は上向きに寄せて葉の明るさをそろえる。
  const normals = geometry.getAttribute('normal');
  for (let i = 0; i < normals.count; i++) {
    const n = new THREE.Vector3(normals.getX(i), normals.getY(i), normals.getZ(i)).lerp(new THREE.Vector3(0, 1, 0), 0.6).normalize();
    normals.setXYZ(i, n.x, n.y, n.z);
  }
  return geometry;
}

// 平たく潰した小石（20 面体を一段細かくして、少し歪める）。
export function createPebbleGeometry(random = Math.random) {
  const geometry = new THREE.IcosahedronGeometry(0.5, 1);
  const position = geometry.getAttribute('position');
  // 頂点が面ごとに別々なので、歪みは位置から決める（同じ位置の頂点は同じだけ動き、面が割れない）。
  const seed = random() * 100;
  for (let i = 0; i < position.count; i++) {
    const hash = Math.sin(position.getX(i) * 12.9898 + position.getY(i) * 78.233 + position.getZ(i) * 37.719 + seed) * 43758.5453;
    const wobble = 0.85 + (hash - Math.floor(hash)) * 0.3;
    position.setXYZ(i, position.getX(i) * wobble, position.getY(i) * wobble * 0.45, position.getZ(i) * wobble);
  }
  geometry.computeVertexNormals();
  // 底を原点に合わせる。置くときに少し沈めて、頭だけ水面から出す。
  geometry.computeBoundingBox();
  geometry.translate(0, -geometry.boundingBox.min.y, 0);
  geometry.computeBoundingBox();
  return geometry;
}

// 葉の群れの置き場所。中心のまわりに count 枚を、重なりすぎないよう少しずつ離して並べる。
export function layoutLilyCluster(center, count, random = Math.random) {
  const pads = [];
  for (let i = 0; i < count; i++) {
    let x = center.x;
    let z = center.z;
    const size = 0.6 + random() * 0.4;
    for (let attempt = 0; attempt < 8; attempt++) {
      const angle = random() * TAU;
      const distance = i === 0 ? 0 : 0.7 + random() * 1.5;
      x = center.x + Math.cos(angle) * distance;
      z = center.z + Math.sin(angle) * distance;
      const clear = pads.every((pad) => Math.hypot(pad.x - x, pad.z - z) > (pad.size + size) * 0.42);
      if (clear) break;
    }
    pads.push({ x, z, size, rotation: random() * TAU });
  }
  return pads;
}

export function waterShoreDecorEnabled(config, search = '') {
  const fromUrl = new URLSearchParams(search).get('lilyPads');
  if (fromUrl !== null) return fromUrl !== '0';
  return Boolean(config.visuals.waterLilyPads);
}
