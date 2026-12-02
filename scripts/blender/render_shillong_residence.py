import math
import os
import random
import bpy
from mathutils import Vector

OUT_DIR = os.path.abspath("public/assets/raw")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_cycles(samples=56, res_x=1920, res_y=1080):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    device_set = False
    for dev_type in ("OPTIX", "CUDA", "NONE"):
        try:
            prefs.compute_device_type = dev_type
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type in ("OPTIX", "CUDA")]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type in ("OPTIX", "CUDA")
                scene.cycles.device = "GPU"
                device_set = True
                break
        except Exception:
            pass
    if not device_set:
        scene.cycles.device = "CPU"

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPTIX" if scene.cycles.device == "GPU" else "OPENIMAGEDENOISE"
    except Exception:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"

    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 6

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.view_transform = "Filmic"


def make_mat(name, base_color, roughness=0.55, metallic=0.0, bump_scale=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    if bump_scale > 0:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 22.0
        noise.inputs["Detail"].default_value = 8.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_scale
        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_glass_mat(name="ArchGlass"):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.78, 0.88, 0.96, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.04
    bsdf.inputs["IOR"].default_value = 1.5
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = 0.24
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_stone_mat(name="KhasiStone"):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.inputs["Scale"].default_value = 3.8
    brick.inputs["Mortar Size"].default_value = 0.025
    brick.inputs["Color1"].default_value = (0.34, 0.32, 0.29, 1.0)
    brick.inputs["Color2"].default_value = (0.22, 0.21, 0.19, 1.0)
    brick.inputs["Mortar"].default_value = (0.14, 0.15, 0.13, 1.0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 16.0
    noise.inputs["Detail"].default_value = 8.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    bsdf.inputs["Roughness"].default_value = 0.82
    nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_corrugated_roof_mat():
    mat = bpy.data.materials.new(name="MaroonCGIRoof")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "X"
    wave.wave_profile = "SIN"
    wave.inputs["Scale"].default_value = 28.0
    wave.inputs["Distortion"].default_value = 0.15
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.55
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (0.25, 0.05, 0.09, 1.0)
    mix.inputs["B"].default_value = (0.15, 0.03, 0.06, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.42
    bsdf.inputs["Roughness"].default_value = 0.36
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True


def add_box(name, loc, size, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.data.materials.append(mat)
    return obj


def add_pitched_roof(name, center_x, center_y, z_base, width, depth, ridge_h, mat):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    hw = width / 2.0
    hd = depth / 2.0
    verts = [
        (-hw, -hd, 0.0), (hw, -hd, 0.0), (hw, hd, 0.0), (-hw, hd, 0.0),
        (0.0, -hd, ridge_h), (0.0, hd, ridge_h),
        (-hw, -hd, -0.14), (hw, -hd, -0.14), (hw, hd, -0.14), (-hw, hd, -0.14),
        (0.0, -hd, ridge_h - 0.14), (0.0, hd, ridge_h - 0.14),
    ]
    faces = [
        (0, 1, 4), (2, 3, 5),
        (0, 4, 5, 3), (1, 2, 5, 4),
        (6, 7, 10), (8, 9, 11),
        (0, 1, 7, 6), (1, 2, 8, 7), (2, 3, 9, 8), (3, 0, 6, 9),
    ]
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (center_x, center_y, z_base)
    obj.data.materials.append(mat)
    return obj


def add_organic_pine(name, loc, height, bark_mat, foliage_mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.16, depth=height * 0.55, location=(loc[0], loc[1], loc[2] + height * 0.27))
    trunk = bpy.context.active_object
    trunk.name = name + "_Trunk"
    smooth(trunk)
    trunk.data.materials.append(bark_mat)
    for tier in range(7):
        frac = tier / 7.0
        z = loc[2] + height * (0.30 + frac * 0.60)
        spread = height * (0.20 - frac * 0.14)
        b_count = 6 if tier < 5 else 4
        for b in range(b_count):
            ang = b * (2 * math.pi / b_count) + tier * 0.45
            bx = loc[0] + math.cos(ang) * spread * 0.48
            by = loc[1] + math.sin(ang) * spread * 0.48
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=spread * 0.62, location=(bx, by, z))
            puff = bpy.context.active_object
            puff.name = f"{name}_T{tier}_{b}"
            puff.scale = (1.15, 1.15, 0.48)
            smooth(puff)
            puff.data.materials.append(foliage_mat)


def add_geranium_pot(name, loc, pot_mat, leaf_mat, bloom_mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.18, depth=0.30, location=(loc[0], loc[1], loc[2] + 0.15))
    pot = bpy.context.active_object
    smooth(pot)
    pot.data.materials.append(pot_mat)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.23, location=(loc[0], loc[1], loc[2] + 0.34))
    fol = bpy.context.active_object
    fol.scale = (1.1, 1.1, 0.72)
    smooth(fol)
    fol.data.materials.append(leaf_mat)
    for dx, dy, dz in [(-0.08, -0.05, 0.44), (0.09, 0.04, 0.46), (0.0, -0.09, 0.42), (-0.02, 0.08, 0.43)]:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.065, location=(loc[0] + dx, loc[1] + dy, loc[2] + dz))
        bl = bpy.context.active_object
        smooth(bl)
        bl.data.materials.append(bloom_mat)


def build_scene():
    clear_scene()
    random.seed(42)

    m_plaster = make_mat("EkraPlaster", (0.94, 0.92, 0.87), roughness=0.72, bump_scale=0.10)
    m_stone = make_stone_mat("KhasiStone")
    m_dark_timber = make_mat("DarkTimber", (0.13, 0.09, 0.07), roughness=0.55, bump_scale=0.15)
    m_upvc = make_mat("UPVCFrame", (0.07, 0.09, 0.12), roughness=0.28, metallic=0.12)
    m_roof = make_corrugated_roof_mat()
    m_terrace_tile = make_mat("TerraceSlate", (0.28, 0.29, 0.30), roughness=0.45, bump_scale=0.08)
    m_grass = make_mat("HighlandGrass", (0.11, 0.24, 0.10), roughness=0.88, bump_scale=0.25)
    m_hill = make_mat("KhasiHill", (0.08, 0.17, 0.11), roughness=0.92, bump_scale=0.35)
    m_water = make_mat("ReflectingPool", (0.03, 0.18, 0.26), roughness=0.03, metallic=0.15)
    m_glass = make_glass_mat("ArchGlass")
    m_interior_warm = make_mat("InteriorWarm", (0.98, 0.82, 0.56), roughness=0.4, emission=(1.0, 0.72, 0.34), emission_strength=0.15)
    m_lantern_glow = make_mat("LanternGlow", (1.0, 0.88, 0.65), roughness=0.2, emission=(1.0, 0.78, 0.42), emission_strength=0.25)
    m_pot = make_mat("Terracotta", (0.56, 0.22, 0.14), roughness=0.70, bump_scale=0.08)
    m_leaf = make_mat("Foliage", (0.07, 0.20, 0.08), roughness=0.68)
    m_bloom = make_mat("GeraniumRed", (0.82, 0.10, 0.26), roughness=0.48)
    m_bark = make_mat("PineBark", (0.16, 0.11, 0.08), roughness=0.88)
    m_pine = make_mat("ShillongPine", (0.05, 0.14, 0.07), roughness=0.78)
    m_cherry = make_mat("CherryBlossom", (0.86, 0.28, 0.54), roughness=0.52)

    # Lawn, courtyard & reflecting pool
    add_box("Lawn", (0, 0, -0.3), (95, 95, 0.6), m_grass)
    add_box("CourtyardStone", (0, -6.4, 0.02), (19.5, 11.5, 0.12), m_terrace_tile)
    add_box("GardenPath", (0, -11.5, 0.05), (4.2, 14.0, 0.10), m_stone)
    add_box("WaterBasinRim", (5.8, -10.4, 0.14), (8.2, 5.6, 0.28), m_stone)
    add_box("WaterSurface", (5.8, -10.4, 0.22), (7.6, 5.0, 0.08), m_water)

    # Distant Khasi Hills (low horizon silhouette so upper sky stays expansive!)
    for idx, (hx, hy, hz, rx, ry) in enumerate([
        (-34, 48, 5.2, 36, 18), (0, 56, 7.0, 48, 22), (34, 48, 5.8, 36, 18),
        (-56, 30, 4.0, 28, 16), (56, 30, 4.2, 28, 16)
    ]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(hx, hy, -2.5))
        hill = bpy.context.active_object
        hill.scale = (rx, ry, hz)
        smooth(hill)
        hill.data.materials.append(m_hill)

    # Khasi Stone Plinth & Retaining Terrace
    add_box("StonePlinth", (0, 0.8, 0.85), (15.4, 8.8, 1.7), m_stone)
    add_box("UpperDeckSlab", (0, 0.2, 1.75), (15.8, 9.6, 0.22), m_plaster)

    for s in range(9):
        add_box(f"Step_{s}", (0, -6.2 + s * 0.42, 0.18 + s * 0.19), (3.0, 0.45, 0.20), m_stone)

    # Assam-type Heritage Wings
    add_box("LeftWingLower", (-4.4, 1.0, 3.1), (5.2, 6.8, 2.7), m_plaster)
    add_box("LeftWingUpper", (-4.4, 1.0, 5.55), (5.4, 7.0, 2.3), m_plaster)
    add_box("RightWingLower", (4.4, 1.0, 3.1), (5.2, 6.8, 2.7), m_plaster)
    add_box("RightWingUpper", (4.4, 1.0, 5.55), (5.4, 7.0, 2.3), m_plaster)
    add_box("CenterBody", (0, 2.0, 4.1), (4.2, 5.2, 4.8), m_plaster)

    for wx in (-4.4, 4.4):
        for bx in (-2.4, -0.8, 0.8, 2.4):
            add_box(f"BattenV_{wx}_{bx}", (wx + bx, -2.42, 4.3), (0.11, 0.08, 4.9), m_dark_timber)
        for bz in (1.85, 4.25, 6.62):
            add_box(f"BattenH_{wx}_{bz}", (wx, -2.43, bz), (5.35, 0.10, 0.14), m_dark_timber)

    for side_x in (-5.0, 5.0):
        add_box(f"BalustradeRail_{side_x}", (side_x, -4.4, 2.55), (4.8, 0.22, 0.14), m_plaster)
        for px in range(7):
            add_box(f"Baluster_{side_x}_{px}", (side_x - 2.1 + px * 0.7, -4.4, 2.15), (0.16, 0.16, 0.72), m_plaster)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.9, depth=0.22, location=(0, -3.1, 4.35))
    balc = bpy.context.active_object
    balc.scale = (1.05, 0.65, 1.0)
    smooth(balc)
    balc.data.materials.append(m_plaster)

    # UPVC Multi-Bay Panoramic Windows + Glowing Warm Rooms
    window_specs = [
        ("Win_L1", (-4.4, -2.38, 3.05), (2.7, 0.18, 1.7)),
        ("Win_L2", (-4.4, -2.44, 5.45), (2.9, 0.18, 1.6)),
        ("Win_R1", (4.4, -2.38, 3.05), (2.7, 0.18, 1.7)),
        ("Win_R2", (4.4, -2.44, 5.45), (2.9, 0.18, 1.6)),
        ("Win_C1", (0.0, -0.58, 3.05), (2.3, 0.18, 2.1)),
        ("Win_C2", (0.0, -0.58, 5.45), (2.5, 0.18, 1.85)),
    ]
    for wname, wloc, wsize in window_specs:
        # Outer dark UPVC frame bars
        add_box(wname + "_Top", (wloc[0], wloc[1] - 0.06, wloc[2] + wsize[2] * 0.47), (wsize[0], 0.14, 0.09), m_upvc)
        add_box(wname + "_Bot", (wloc[0], wloc[1] - 0.06, wloc[2] - wsize[2] * 0.47), (wsize[0], 0.14, 0.09), m_upvc)
        add_box(wname + "_Left", (wloc[0] - wsize[0] * 0.48, wloc[1] - 0.06, wloc[2]), (0.09, 0.14, wsize[2]), m_upvc)
        add_box(wname + "_Right", (wloc[0] + wsize[0] * 0.48, wloc[1] - 0.06, wloc[2]), (0.09, 0.14, wsize[2]), m_upvc)
        add_box(wname + "_MulV", (wloc[0], wloc[1] - 0.06, wloc[2]), (0.07, 0.12, wsize[2] * 0.94), m_upvc)
        add_box(wname + "_MulH", (wloc[0], wloc[1] - 0.06, wloc[2] + wsize[2] * 0.22), (wsize[0] * 0.94, 0.12, 0.06), m_upvc)
        # Warm glowing interior room plane behind glass
        add_box(wname + "_Interior", (wloc[0], wloc[1] + 0.08, wloc[2]), (wsize[0] * 0.92, 0.06, wsize[2] * 0.90), m_interior_warm)
        # Semi-transparent reflective architectural glass
        g_obj = add_box(wname + "_Glass", (wloc[0], wloc[1] - 0.05, wloc[2]), (wsize[0] * 0.92, 0.02, wsize[2] * 0.90), m_glass)
        g_obj.visible_shadow = False

    # Steep Pitched Maroon Corrugated Roofs
    add_pitched_roof("RoofLeft", -4.4, 1.0, 6.72, 6.4, 8.2, 2.05, m_roof)
    add_pitched_roof("RoofRight", 4.4, 1.0, 6.72, 6.4, 8.2, 2.05, m_roof)
    add_pitched_roof("RoofCenter", 0.0, 1.6, 6.52, 4.8, 6.8, 1.65, m_roof)
    add_pitched_roof("PorchHood", 0.0, -1.6, 4.25, 3.6, 2.4, 0.85, m_roof)

    lantern_objs = []
    for lx, ly, lz in [(-2.0, -2.55, 3.3), (2.0, -2.55, 3.3), (-1.7, -6.5, 0.75), (1.7, -6.5, 0.75), (-2.3, -10.5, 0.55)]:
        add_box(f"LanternPost_{lx}", (lx, ly, lz - 0.18), (0.16, 0.16, 0.36), m_dark_timber)
        add_box(f"LanternBulb_{lx}", (lx, ly, lz + 0.06), (0.14, 0.14, 0.18), m_lantern_glow)
        lantern_objs.append((lx, ly, lz + 0.06))

    pot_positions = [
        (-2.2, -4.7, 1.85), (-2.9, -4.7, 1.85), (2.2, -4.7, 1.85), (2.9, -4.7, 1.85),
        (-1.6, -5.8, 0.12), (1.6, -5.8, 0.12), (-1.8, -7.2, 0.12), (1.8, -7.2, 0.12),
        (-3.4, -3.2, 1.85), (3.4, -3.2, 1.85)
    ]
    for idx, pos in enumerate(pot_positions):
        add_geranium_pot(f"Pot_{idx}", pos, m_pot, m_leaf, m_bloom)

    pines = [
        (-11.8, -3.5, 10.5), (-14.5, 5.5, 13.0), (-9.5, 10.0, 11.5),
        (11.8, -2.0, 11.0), (14.8, 6.5, 13.5), (9.8, 11.5, 12.0),
        (-21.0, 17.0, 15.0), (21.0, 18.0, 15.5)
    ]
    for idx, (px, py, ph) in enumerate(pines):
        add_organic_pine(f"Pine_{idx}", (px, py, -0.1), ph, m_bark, m_pine)

    # Organic Shillong pink cherry blossom clusters on right foreground
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.14, depth=3.1, location=(9.2, -6.2, 1.5))
    cb_trunk = bpy.context.active_object
    cb_trunk.rotation_euler = (0.1, -0.18, 0)
    smooth(cb_trunk)
    cb_trunk.data.materials.append(m_bark)
    for idx, (cx, cy, cz, cr) in enumerate([
        (8.4, -6.0, 3.5, 0.85), (9.3, -5.7, 4.0, 0.78), (7.6, -6.3, 3.1, 0.70),
        (8.9, -6.4, 3.3, 0.65), (9.8, -6.1, 3.5, 0.62)
    ]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=cr, location=(cx, cy, cz))
        cbl = bpy.context.active_object
        cbl.scale = (1.15, 1.0, 0.65)
        smooth(cbl)
        cbl.data.materials.append(m_cherry)

    # Camera 1: Wide Hero tilted slightly upward so upper 48% is open sky for monumental white title
    cam_data = bpy.data.cameras.new("HeroCam")
    cam_data.lens = 24.0
    cam_obj = bpy.data.objects.new("HeroCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = (0.0, -24.5, 2.2)
    direction = Vector((0.0, 0.0, 7.6)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Camera 2: Amenities twilight angle
    cam2_data = bpy.data.cameras.new("AmenCam")
    cam2_data.lens = 30.0
    cam2_obj = bpy.data.objects.new("AmenCam", cam2_data)
    bpy.context.collection.objects.link(cam2_obj)
    cam2_obj.location = (11.5, -18.5, 2.6)
    dir2 = Vector((-1.0, 0.5, 3.6)) - cam2_obj.location
    cam2_obj.rotation_euler = dir2.to_track_quat("-Z", "Y").to_euler()

    # World Sky Setup (Vertical Gradient + Sun)
    world = bpy.data.worlds.new("ShillongWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    wt = world.node_tree
    wt.nodes.clear()
    w_out = wt.nodes.new("ShaderNodeOutputWorld")
    w_bg = wt.nodes.new("ShaderNodeBackground")
    tc = wt.nodes.new("ShaderNodeTexCoord")
    sep = wt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = wt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.38, 0.58, 0.85, 1.0)
    ramp.color_ramp.elements[1].position = 0.45
    ramp.color_ramp.elements[1].color = (0.08, 0.25, 0.56, 1.0)
    wt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    wt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    wt.links.new(ramp.outputs["Color"], w_bg.inputs["Color"])
    wt.links.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

    sun_data = bpy.data.lights.new("ShillongSun", type="SUN")
    sun_obj = bpy.data.objects.new("ShillongSun", sun_data)
    bpy.context.collection.objects.link(sun_obj)

    night_lights = []
    for idx, (lx, ly, lz) in enumerate([(-4.4, -1.8, 3.1), (-4.4, -1.8, 5.4), (4.4, -1.8, 3.1), (4.4, -1.8, 5.4), (0.0, -0.3, 3.1), (0.0, -0.3, 5.4)]):
        ld = bpy.data.lights.new(f"RoomLight_{idx}", type="POINT")
        ld.color = (1.0, 0.72, 0.36)
        ld.energy = 0.0
        ld.shadow_soft_size = 0.4
        lo = bpy.data.objects.new(f"RoomLight_{idx}", ld)
        lo.location = (lx, ly, lz)
        bpy.context.collection.objects.link(lo)
        night_lights.append(ld)
    for idx, (lx, ly, lz) in enumerate(lantern_objs):
        ld = bpy.data.lights.new(f"LanternPoint_{idx}", type="POINT")
        ld.color = (1.0, 0.76, 0.40)
        ld.energy = 0.0
        ld.shadow_soft_size = 0.25
        lo = bpy.data.objects.new(f"LanternPoint_{idx}", ld)
        lo.location = (lx, ly - 0.2, lz + 0.05)
        bpy.context.collection.objects.link(lo)
        night_lights.append(ld)

    # --- RENDER 1: HERO DAY ---
    bpy.context.scene.camera = cam_obj
    w_bg.inputs["Strength"].default_value = 1.25
    sun_obj.rotation_euler = (math.radians(48), math.radians(20), math.radians(38))
    sun_data.energy = 4.6
    sun_data.color = (1.0, 0.96, 0.89)
    m_interior_warm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.35
    m_lantern_glow.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.25
    bpy.context.scene.view_settings.exposure = -0.15
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, "hero-day.png")
    bpy.ops.render.render(write_still=True)

    # --- RENDER 2: HERO NIGHT ---
    ramp.color_ramp.elements[0].color = (0.05, 0.12, 0.28, 1.0)
    ramp.color_ramp.elements[1].color = (0.015, 0.04, 0.12, 1.0)
    w_bg.inputs["Strength"].default_value = 0.55
    sun_data.energy = 0.35
    sun_data.color = (0.45, 0.62, 1.0)
    m_interior_warm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 11.0
    m_lantern_glow.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 16.0
    for idx, l in enumerate(night_lights):
        l.energy = 380.0 if idx < 6 else 160.0
    bpy.context.scene.view_settings.exposure = 0.05
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, "hero-night.png")
    bpy.ops.render.render(write_still=True)

    # --- RENDER 3: AMENITIES TWILIGHT ---
    bpy.context.scene.camera = cam2_obj
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, "amenities-twilight.png")
    bpy.ops.render.render(write_still=True)

    print("BLENDER_V2_COMPLETE")


if __name__ == "__main__":
    set_cycles(samples=56, res_x=1920, res_y=1080)
    build_scene()
