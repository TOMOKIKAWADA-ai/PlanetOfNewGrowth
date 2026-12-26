import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PICKUP_TYPES = ['hp', 'mp', 'burst', 'magnet', 'shield', 'speed'];

// B1-1（2026-11-19）: Blender で手作りした拾うアイテム 6 種が、GLB として読めて、main.js から参照されている。
test('every pickup type has a hand-built GLB wired into PICKUP_MODELS', () => {
  const main = readFileSync(fileURLToPath(new URL('../src/main.js', import.meta.url)), 'utf8');
  for (const type of PICKUP_TYPES) {
    const bytes = readFileSync(fileURLToPath(new URL(`../assets/pickups/pickup_${type}.glb`, import.meta.url)));
    assert.equal(bytes.subarray(0, 4).toString('latin1'), 'glTF', `pickup_${type}.glb is not a GLB`);
    assert.ok(bytes.length < 64 * 1024, `pickup_${type}.glb is larger than 64 KB`);
    assert.ok(main.includes(`../assets/pickups/pickup_${type}.glb`), `PICKUP_MODELS has no ${type}`);
  }
});

// B1-2（2026-12-26）: 経験値オーブの結晶。数が多いので軽いこと、色が頂点に入っていること、読み込んだ形がオーブに使われること。
test('the experience crystal is light, vertex-colored and used by the orb once installed', async () => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const { ExperienceOrb, installPickupModel } = await import('../src/entities.js');
  const { Config } = await import('../src/config.js');
  const bytes = readFileSync(fileURLToPath(new URL('../assets/pickups/pickup_xp.glb', import.meta.url)));
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  let geometry = null;
  gltf.scene.traverse((child) => { if (child.isMesh) geometry = child.geometry; });
  assert.ok(geometry.index.count / 3 <= 40, 'too many triangles for a shape drawn hundreds of times');
  assert.ok(geometry.attributes.color, 'no vertex colors');

  const orb = new ExperienceOrb({});
  const place = { x: 1, y: 0, z: 2 };
  orb.reset(place, 1, 'xp');
  assert.equal(orb.model.geometry.type, 'OctahedronGeometry');

  installPickupModel('xp', geometry, Config.pickups.models.xpSize);
  orb.reset(place, 1, 'xp');
  assert.equal(orb.model.geometry, geometry);
  assert.equal(orb.model.material.vertexColors, true);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  assert.ok(Math.abs(max.y - min.y - Config.pickups.models.xpSize) < 1e-3, 'the crystal should stand upright at xpSize');

  orb.reset(place, 1, 'mp');
  assert.notEqual(orb.model.geometry, geometry);
});
