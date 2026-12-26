# Hand-built experience orb candidates (backlog B1-2, 2026-12-26). No generated images or models.
# The game draws up to hundreds of these at once with an unlit material, so each shape is tiny (tens of triangles) and
# its shading is baked into vertex colors (COLOR_0, linear). Output: one mesh, centered, longest side 1, Y-up.
#   blender -b --factory-startup --python scripts/blender/build_xp_orb.py -- <outDir> <preview.png> <groundTexture>
# Every path must be absolute. The preview copies the game's human and bird cameras (Config.camera) and lays the
# current octahedron, the candidates and the MP pickup side by side.
# The game uses the crystal: copy pickup_xp_crystal.glb to assets/pickups/pickup_xp.glb.
import math
import os
import sys

import bpy
from mathutils import Euler, Vector

out_dir, preview, ground_tex = sys.argv[sys.argv.index('--') + 1:][:3]
os.makedirs(out_dir, exist_ok=True)

# PICKUP_SPECS colors in src/entities.js (sRGB).
XP, MP = 0x69D2FF, 0x63A8FF
SIZES = {'crystal': 0.62, 'sprout': 0.62}
LIGHT = Vector((-0.35, -0.45, 0.82)).normalized()


def srgb(hex_color):
    return Vector(((hex_color >> 16 & 255) / 255, (hex_color >> 8 & 255) / 255, (hex_color & 255) / 255))


def mix(a, b, t):
    return a * (1 - t) + b * t


BASE, DEEP, PALE = srgb(XP), srgb(0x2A8FD6), srgb(0xA6E6FF)
LEAF, LEAF_DEEP = srgb(0xB9FFD9), srgb(0x3FB98F)


def shade(normal, dark, mid, light):
    k = normal.dot(LIGHT) * 0.5 + 0.5
    return mix(dark, mid, k / 0.55) if k < 0.55 else mix(mid, light, (k - 0.55) / 0.45)


def make(name, faces):
    """faces: list of (points, (dark, mid, light)). Every face gets its own vertices, so facets stay crisp."""
    verts, polys, colors = [], [], []
    for points, ramp in faces:
        points = [Vector(p) for p in points]
        normal = (points[1] - points[0]).cross(points[2] - points[0]).normalized()
        polys.append(list(range(len(verts), len(verts) + len(points))))
        verts += points
        color = shade(normal, *ramp)
        colors += [(*(c ** 2.2 for c in color), 1.0)] * len(points)
    lo = Vector([min(v[i] for v in verts) for i in range(3)])
    hi = Vector([max(v[i] for v in verts) for i in range(3)])
    scale = 1 / max(hi - lo)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(v - (lo + hi) / 2) * scale for v in verts], [], polys)
    layer = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(colors):
        layer.data[i].color = c
    mesh.color_attributes.active_color = layer
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def outward(points, center):
    a, b, c = (Vector(p) for p in points[:3])
    return points if (b - a).cross(c - a).dot((a + b + c) / 3 - Vector(center)) > 0 else list(reversed(points))


def lathe(rings, sides, ramp, center=(0, 0, 0)):
    """rings: (z, radius) from bottom to top; radius 0 closes to a point."""
    faces = []
    for (z0, r0), (z1, r1) in zip(rings, rings[1:]):
        for i in range(sides):
            a, b = (2 * math.pi * (i + k) / sides for k in (0, 1))
            ring = [(r0 * math.cos(a), r0 * math.sin(a), z0), (r0 * math.cos(b), r0 * math.sin(b), z0),
                    (r1 * math.cos(b), r1 * math.sin(b), z1), (r1 * math.cos(a), r1 * math.sin(a), z1)]
            if r0 == 0:
                ring = [ring[0], ring[2], ring[3]]
            elif r1 == 0:
                ring = ring[:3]
            faces.append((outward(ring, center), ramp))
    return faces


def crystal():
    # A six-sided gem: long point below, short crown above, so it does not read as the round MP drop.
    return make('crystal', lathe([(-0.5, 0), (0.08, 0.36), (0.22, 0.32), (0.5, 0)], 6, (DEEP, BASE, PALE)))


def sprout():
    # A faceted seed with two raised seed leaves: the game's title in one small silhouette.
    faces = lathe([(-0.42, 0), (-0.12, 0.27), (0.1, 0.2), (0.24, 0)], 6, (DEEP, BASE, PALE), (0, 0, -0.1))
    for side in (-1, 1):
        root, tip = Vector((0, 0, 0.16)), Vector((side * 0.42, 0, 0.5))
        mid = root.lerp(tip, 0.55) + Vector((0, 0, 0.07))
        left, right = mid + Vector((0, 0.15, 0)), mid - Vector((0, 0.15, 0))
        under = mid - Vector((side * -0.05, 0, 0.11))
        center = (root + tip + left + right + under) / 5
        for tri in ((root, left, right), (tip, left, right), (root, left, under), (root, right, under),
                    (tip, left, under), (tip, right, under)):
            faces.append((outward(list(tri), center), (LEAF_DEEP, LEAF, PALE)))
    return make('sprout', faces)


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()

material = bpy.data.materials.new('XpVertexColor')
material.use_nodes = True
attribute = material.node_tree.nodes.new('ShaderNodeVertexColor')
attribute.layer_name = 'Color'
material.node_tree.links.new(attribute.outputs['Color'], material.node_tree.nodes['Principled BSDF'].inputs['Base Color'])

models = {}
for build in (crystal, sprout):
    obj = build()
    obj.data.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    path = os.path.join(out_dir, f'pickup_xp_{obj.name}.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True,
                              export_vertex_color='ACTIVE')
    print(f'{obj.name}: {sum(len(p.vertices) - 2 for p in obj.data.polygons)} tris -> {path}')
    models[obj.name] = obj


# --- preview ------------------------------------------------------------------------------------------------------
def flat_material(name, color_socket):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    emission, output = nodes.new('ShaderNodeEmission'), nodes.new('ShaderNodeOutputMaterial')
    links.new(emission.outputs[0], output.inputs[0])
    color_socket(nodes, links, emission.inputs['Color'])
    return mat


def solid(hex_color):
    return lambda nodes, links, socket: setattr(socket, 'default_value', (*(c ** 2.2 for c in srgb(hex_color)), 1))


def from_vertex(nodes, links, socket):
    node = nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Color'
    links.new(node.outputs['Color'], socket)


def from_ground(nodes, links, socket):
    tex, coord, mapping = (nodes.new(n) for n in ('ShaderNodeTexImage', 'ShaderNodeTexCoord', 'ShaderNodeMapping'))
    tex.image = bpy.data.images.load(ground_tex)
    mapping.inputs['Scale'].default_value = (1 / 12, 1 / 12, 1)
    links.new(coord.outputs['Object'], mapping.inputs['Vector'])
    links.new(mapping.outputs['Vector'], tex.inputs['Vector'])
    links.new(tex.outputs['Color'], socket)


unlit = flat_material('unlit', from_vertex)
bpy.ops.mesh.primitive_plane_add(size=160)
bpy.context.object.data.materials.append(flat_material('ground', from_ground))
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.23)
octahedron = bpy.context.object
octahedron.data = bpy.data.meshes.new('octahedron')
r = 0.23
octahedron.data.from_pydata([(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)], [],
                            [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)])
octahedron.data.materials.append(flat_material('xp', solid(XP)))
bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                '../../assets/pickups/pickup_mp.glb'))
drop = bpy.context.selected_objects[0]
drop.data.materials.clear()
drop.data.materials.append(flat_material('mp', solid(MP)))
for obj in models.values():
    obj.data.materials.clear()
    obj.data.materials.append(unlit)

columns = [(octahedron, 1), (models['crystal'], SIZES['crystal']), (models['sprout'], SIZES['sprout']), (drop, 0.72)]
for column, (obj, size) in enumerate(columns):
    for row in range(4):
        copy = bpy.data.objects.new(f'{obj.name}{row}', obj.data)
        bpy.context.scene.collection.objects.link(copy)
        copy.scale = (size,) * 3
        copy.location = ((column - 1.5) * 2.2, 2 - row * 1.5, 0.45)
        copy.rotation_euler = Euler((0, 0, row * 0.8 + 0.3))
    obj.hide_render = True

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 16
scene.cycles.use_denoising = False
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
camera.data.sensor_fit = 'VERTICAL'
scene.collection.objects.link(camera)
scene.camera = camera
for name, height, distance, fov, pitch in (('human', 3.2, 10.5, 48, 0.38), ('bird', 34, 12, 58, 1.22)):
    focus = Vector((0, 0, 0.9))
    camera.location = focus + Vector((0, -math.cos(pitch) * distance, math.sin(pitch) * distance + height))
    camera.rotation_euler = (focus - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.angle = math.radians(fov)
    scene.render.filepath = preview.replace('.png', f'-{name}.png')
    bpy.ops.render.render(write_still=True)
    print('preview', scene.render.filepath)
