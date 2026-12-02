import math
import os
import bpy
from mathutils import Vector

OUT_DIR = os.path.abspath("public/assets/raw")
os.makedirs(OUT_DIR, exist_ok=True)


def setup_cycles():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for dev_type in ("OPTIX", "CUDA", "NONE"):
        try:
            prefs.compute_device_type = dev_type
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type in ("OPTIX", "CUDA")]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type in ("OPTIX", "CUDA")
                scene.cycles.device = "GPU"
                break
        except Exception:
            pass
    scene.cycles.samples = 48
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPTIX" if scene.cycles.device == "GPU" else "OPENIMAGEDENOISE"
    except Exception:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"
    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass


def mat(name, color, rough=0.5, metal=0.0, emit=None, emit_str=0.0):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emit and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_str
    return m


def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    o.data.materials.append(m)
    return o


def render_kitchen():
    setup_cycles()
    m_wall = mat("LimeWall", (0.92, 0.90, 0.85), 0.78)
    m_pine = mat("ShillongPine", (0.48, 0.30, 0.16), 0.42)
    m_stone = mat("KhasiCounter", (0.22, 0.22, 0.21), 0.32)
    m_upvc = mat("UPVC", (0.07, 0.09, 0.12), 0.25, 0.1)
    m_linen = mat("Linen", (0.85, 0.83, 0.78), 0.85)
    m_hill = mat("Hills", (0.09, 0.21, 0.12), 0.90)
    m_lamp = mat("WarmBulb", (1.0, 0.88, 0.65), 0.2, emit=(1.0, 0.82, 0.50), emit_str=14.0)

    # Room shell (front wall open for UPVC panoramic view)
    box("Floor", (0, 0, -0.05), (9.0, 8.0, 0.1), m_pine)
    box("Ceiling", (0, 0, 3.35), (9.0, 8.0, 0.12), m_pine)
    box("LeftWall", (-4.4, 0, 1.65), (0.2, 8.0, 3.3), m_wall)
    box("RightWall", (4.4, 0, 1.65), (0.2, 8.0, 3.3), m_wall)
    # UPVC window mullions across back wall (y=3.8)
    for mx in (-3.2, -1.0, 1.2, 3.4):
        box(f"Mullion_{mx}", (mx, 3.8, 1.65), (0.10, 0.12, 3.3), m_upvc)
    box("Sill", (0, 3.8, 0.35), (8.8, 0.22, 0.12), m_upvc)
    box("Header", (0, 3.8, 3.05), (8.8, 0.22, 0.18), m_upvc)

    # Khasi Stone Kitchen Island
    box("IslandBase", (0.2, 0.4, 0.45), (3.4, 1.15, 0.90), m_pine)
    box("IslandTop", (0.2, 0.4, 0.93), (3.6, 1.30, 0.08), m_stone)
    # Back cabinets
    box("CabinetWall", (-2.6, 2.2, 0.45), (2.4, 0.75, 0.90), m_pine)
    box("CabinetTop", (-2.6, 2.2, 0.93), (2.45, 0.80, 0.06), m_stone)
    # Dining stools
    for sx in (-0.8, 0.2, 1.2):
        box(f"Stool_{sx}", (sx, -0.7, 0.32), (0.42, 0.42, 0.64), m_pine)
        box(f"StoolPad_{sx}", (sx, -0.7, 0.66), (0.44, 0.44, 0.06), m_linen)
    # Pendant lights
    for px in (-0.5, 0.9):
        box(f"Cord_{px}", (px, 0.4, 2.75), (0.02, 0.02, 1.1), m_upvc)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.14, location=(px, 0.4, 2.15))
        bpy.context.active_object.data.materials.append(m_lamp)

    # Distant Khasi ridge hills outside window
    for hx, hy, hz, rx in [(-8, 22, 4.5, 16), (6, 28, 6.2, 22), (18, 24, 5.0, 18)]:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(hx, hy, -1.0))
        h = bpy.context.active_object
        h.scale = (rx, 10.0, hz)
        h.data.materials.append(m_hill)

    world = bpy.context.scene.world = bpy.data.worlds.new("W1")
    wt = world.node_tree
    bg = wt.nodes["Background"]
    bg.inputs["Color"].default_value = (0.58, 0.76, 0.92, 1.0)
    bg.inputs["Strength"].default_value = 1.6

    sun = bpy.data.lights.new("Sun", type="SUN")
    sun.energy = 4.0
    sun.color = (1.0, 0.95, 0.86)
    so = bpy.data.objects.new("Sun", sun)
    so.rotation_euler = (math.radians(58), math.radians(15), math.radians(155))
    bpy.context.collection.objects.link(so)

    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.data.lens = 26.0
    cam.location = (1.6, -4.4, 1.48)
    cam.rotation_euler = (Vector((-0.2, 3.0, 1.25)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, "gallery-2.png")
    bpy.ops.render.render(write_still=True)


def render_bedroom():
    setup_cycles()
    m_wall = mat("LimeWall", (0.93, 0.91, 0.86), 0.78)
    m_pine = mat("ShillongPine", (0.45, 0.28, 0.15), 0.44)
    m_upvc = mat("UPVC", (0.07, 0.09, 0.12), 0.25, 0.1)
    m_linen = mat("Linen", (0.88, 0.86, 0.81), 0.88)
    m_maroon = mat("BurgundyThrow", (0.28, 0.07, 0.16), 0.82)
    m_hill = mat("Hills", (0.08, 0.19, 0.11), 0.90)

    box("Floor", (0, 0, -0.05), (9.0, 8.0, 0.1), m_pine)
    # Pitched timber roof rafters
    box("PitchL", (-2.2, 0, 3.2), (5.0, 8.0, 0.14), m_pine, rot=(0, math.radians(-22), 0))
    box("PitchR", (2.2, 0, 3.2), (5.0, 8.0, 0.14), m_pine, rot=(0, math.radians(22), 0))
    for ry in (-2.5, -0.8, 0.9, 2.6):
        box(f"Beam_{ry}", (0, ry, 2.85), (8.8, 0.14, 0.16), m_pine)
    box("LeftWall", (-4.3, 0, 1.5), (0.2, 8.0, 3.2), m_wall)
    box("RightWall", (4.3, 0, 1.5), (0.2, 8.0, 3.2), m_wall)

    # Panoramic balcony UPVC sliding doors
    for mx in (-3.2, -0.8, 1.6, 3.6):
        box(f"BMul_{mx}", (mx, 3.8, 1.5), (0.09, 0.12, 3.2), m_upvc)
    box("BSill", (0, 3.8, 0.08), (8.6, 0.18, 0.12), m_upvc)

    # Low timber platform bed + linen + maroon throw
    box("BedFrame", (-0.8, 0.4, 0.22), (2.2, 2.3, 0.36), m_pine)
    box("Mattress", (-0.8, 0.4, 0.46), (2.0, 2.1, 0.24), m_linen)
    box("Throw", (-0.8, 1.0, 0.59), (2.04, 0.85, 0.05), m_maroon)
    box("Pillow1", (-1.3, -0.45, 0.65), (0.75, 0.45, 0.16), m_linen)
    box("Pillow2", (-0.3, -0.45, 0.65), (0.75, 0.45, 0.16), m_linen)

    for hx, hy, hz, rx in [(-6, 22, 4.8, 18), (8, 28, 6.5, 24)]:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(hx, hy, -1.2))
        h = bpy.context.active_object
        h.scale = (rx, 10.0, hz)
        h.data.materials.append(m_hill)

    world = bpy.context.scene.world = bpy.data.worlds.new("W2")
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.64, 0.78, 0.90, 1.0)
    bg.inputs["Strength"].default_value = 1.5

    sun = bpy.data.lights.new("Sun", type="SUN")
    sun.energy = 3.8
    sun.color = (1.0, 0.94, 0.84)
    so = bpy.data.objects.new("Sun", sun)
    so.rotation_euler = (math.radians(62), math.radians(-20), math.radians(145))
    bpy.context.collection.objects.link(so)

    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.data.lens = 25.0
    cam.location = (2.1, -3.9, 1.38)
    cam.rotation_euler = (Vector((-0.4, 2.8, 1.1)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, "gallery-3.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    render_kitchen()
    render_bedroom()
    print("INTERIOR_RENDERS_COMPLETE")
