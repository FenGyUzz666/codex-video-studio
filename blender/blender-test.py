"""Offline Cycles smoke test. Run Blender in the background with -- new-file.png."""
import argparse
import sys
from tempfile import TemporaryDirectory
from math import cos, sin, tau
from pathlib import Path

import bpy
from mathutils import Vector

if not bpy.app.background or "--" not in sys.argv:
    raise ValueError("Run in background with -- new-file.png")
parser = argparse.ArgumentParser(prog="blender-test.py")
parser.add_argument("output", type=Path, help="New PNG path")
parser.add_argument("--optix", action="store_true", help="Require a compatible NVIDIA OptiX device")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = args.output.absolute()
if out.suffix.lower() != ".png" or not out.parent.is_dir():
    raise ValueError("Specify a PNG in an existing directory")
if out.exists() or out.is_symlink():
    raise FileExistsError(out)

scene = bpy.data.scenes.new("ARC 01")
bpy.context.window.scene = scene
render = scene.render
render.engine = "CYCLES"
render.resolution_x, render.resolution_y, render.resolution_percentage = 960, 540, 100
render.image_settings.file_format = "PNG"
render.use_overwrite = False
scene.cycles.samples = 20
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.cycles.device = "CPU"
if args.optix:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "OPTIX"
        prefs.refresh_devices()
    except (TypeError, RuntimeError) as error:
        raise RuntimeError("OptiX unavailable. Retry without --optix.") from error
    for dev in prefs.devices:
        dev.use = dev.type == "OPTIX"
        if dev.use:
            scene.cycles.device = "GPU"
            print("OptiX:", dev.name)
    if scene.cycles.device != "GPU":
        raise RuntimeError("No OptiX device found. Retry without --optix.")
print("Cycles:", scene.cycles.device, scene.cycles.samples, "samples", flush=True)


def material(name, rgb, metallic=0, rough=.4, glow=0):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None:  # Blender 4.x
        mat.use_nodes = True
    inputs = next(n.inputs for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    inputs["Base Color"].default_value = (*rgb, 1)
    inputs["Metallic"].default_value = metallic
    inputs["Roughness"].default_value = rough
    inputs["Emission Color"].default_value = (*rgb, 1)
    inputs["Emission Strength"].default_value = glow
    return mat


def disk(radius, low, high, mat, bevel):
    bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=radius, depth=high-low,
                                       location=(0, 0, (low+high)/2))
    obj = bpy.context.object
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = len(face.vertices) == 4
    edge = obj.modifiers.new("Rounded edge", "BEVEL")
    edge.width, edge.segments, edge.harden_normals = bevel, 5, True


def stroke(mat, width, paths):
    curve = bpy.data.curves.new(mat.name, "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", width/2, 2
    curve.materials.append(mat)
    for path in paths:
        line = curve.splines.new("POLY")
        line.points.add(len(path)-1)
        for p, xyz in zip(line.points, path):
            p.co = (*xyz, 1)
    scene.collection.objects.link(bpy.data.objects.new(mat.name, curve))


def polar(t, r, z):
    return sin(t*tau)*r, cos(t*tau)*r, z


silver = material("Satin aluminium", (.70,.72,.74), .92, .23)
polish = material("Diamond cut", (.81,.82,.84), .99, .14)
rubber = material("Rubber", (.016,.017,.019))
glass = material("Graphite", (.006,.009,.013), .35, .22)
track = material("Track", (.059,.066,.075))
white = material("Display", (.94,.94,.90), glow=1.2)
red = material("Vermilion", (1,.026,.004), glow=1.1)
disk(.925, 0, .074, rubber, .021)
disk(.984, .041, .122, silver, .014)
disk(.974, .114, .15, rubber, .005)
disk(1, .142, .472, silver, .023)
stroke(silver, .011, [[polar(i/224, 1, z) for z in (.17,.436)] for i in range(224)])
disk(.982, .448, .484, polish, .014)
disk(.959, .462, .492, silver, .009)
disk(.89, .477, .494, rubber, .008)
disk(.862, .49, .502, glass, .005)
stroke(track, .015, [[polar(i/240, .78, .503) for i in range(241)]])
stroke(red, .024, [[polar(i/240, .78, .506) for i in range(101)]])
for major in (False, True):
    stroke(white if major else silver, .009 if major else .004,
           [[polar(i/120, r, .504) for r in (.722, .657 if major else .692)]
            for i in range(120) if (i % 10 == 0) == major])
for title, y, size in (("25:00", 0, .36), ("A R C   0 1", .31, .062)):
    bpy.ops.object.text_add(location=(0, y, .505))
    text = bpy.context.object.data
    text.body, text.size, text.align_x, text.align_y = title, size, "CENTER", "CENTER"
    text.materials.append(white)
for point in [(0,-.303,.504), polar(0,.78,.506), polar(25/60,.78,.506)]:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.012, location=point)
    bpy.context.object.data.materials.append(red)

bpy.ops.mesh.primitive_plane_add(size=100)
bpy.context.object.data.materials.append(material("Limestone", (.62,.585,.53), rough=.83))
scene.world = bpy.data.worlds.new("Studio")
scene.world.color = (.22,.23,.26)
# Negative fill gives the turned edge a dark reflection between soft boxes.
bpy.ops.mesh.primitive_plane_add(size=2.7, location=(.3,-3,1.36), rotation=(tau/4,0,0))
flag = bpy.context.object
flag.visible_camera = flag.visible_shadow = False
flag.data.materials.append(rubber)
for pos, size, power in [((-3,-2,4), 3.3, 555), ((3,2,3), 2.2, 155), ((-1.8,1.7,2.5), 1.2, 56)]:
    bpy.ops.object.light_add(type="AREA", location=pos)
    lamp = bpy.context.object
    lamp.data.size, lamp.data.energy = size, power
    lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()
bpy.ops.object.camera_add(location=(1.3,-4.28,5.78))
scene.camera = bpy.context.object
scene.camera.data.lens = 63
scene.camera.rotation_euler = (Vector((0,0,.18))-scene.camera.location).to_track_quat("-Z", "Y").to_euler()
# Exclusive creation also protects files created while Cycles is rendering.
with TemporaryDirectory(dir=out.parent) as staging:
    frame = Path(staging) / "frame.png"
    render.filepath = str(frame)
    bpy.ops.render.render(write_still=True)
    with out.open("xb") as destination:
        destination.write(frame.read_bytes())
print("Created", out)
