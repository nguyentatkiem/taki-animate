"""Công cụ nặn khối mềm cho Blender: tả hình bằng khoảng cách, máy tự hòa các khối vào nhau rồi đổi ra lưới. Mặt nhân vật nhìn về phía -Y, trục Z hướng lên."""
import bpy, math, numpy as np, openvdb
from mathutils import Vector, Matrix
# ---------- Khối cơ bản ----------
def dai(p): return np.sqrt((p * p).sum(-1))
def elip(P, c, r):
    r = np.array(r, 'f'); q = (P - np.array(c, 'f')) / r; k0 = dai(q); k1 = dai(q / r); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cau(P, c, r): return dai(P - np.array(c, 'f')) - r
def que(P, a, b, ra, rb=None):
    a, b = np.array(a, 'f'), np.array(b, 'f'); rb = ra if rb is None else rb; ba = b - a; h = np.clip(((P - a) @ ba) / max(float(ba @ ba), 1e-9), 0, 1); return dai(P - a - h[..., None] * ba) - (ra + (rb - ra) * h)
def hoa(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def khoet(a, b, k): return -hoa(-a, b, k)
def giao(a, b, k): return -hoa(-a, -b, k)
def luoi(ten, f, lo, hi, vx, vl=None, mau=None, muot=0):
    """f nhận mảng điểm (n,3) trả khoảng cách. mau nhận điểm trả màu (n,3)."""
    lo = np.array(lo, 'f'); n = [int(math.ceil((h - l) / vx)) + 1 for l, h in zip(lo, hi)]; ds = []
    ys, zs = np.meshgrid(np.arange(n[1]), np.arange(n[2]), indexing='ij')
    for i in range(0, n[0], 24):
        xs = np.arange(i, min(n[0], i + 24)); P = np.stack(np.meshgrid(xs, np.arange(n[1]), np.arange(n[2]), indexing='ij'), -1).astype('f') * vx + lo; ds.append(np.clip(f(P.reshape(-1, 3)), -4 * vx, 4 * vx).reshape(P.shape[:3]))
    g = openvdb.FloatGrid(4 * vx); g.copyFromArray(np.concatenate(ds).astype('f')); pts, quad = g.convertToQuads(0.0)
    pts = pts.astype('f') * vx + lo; me = bpy.data.meshes.new(ten); me.vertices.add(len(pts)); me.vertices.foreach_set('co', pts.ravel()); m = len(quad); me.loops.add(m * 4); me.loops.foreach_set('vertex_index', quad[:, ::-1].astype('i').ravel()); me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(m, dtype='i') * 4); me.update(calc_edges=True); me.validate(); me.shade_smooth()
    if mau is not None: toMau(me, mau)
    return vatThe(ten, me, vl)
def toMau(me, mau):
    n = len(me.vertices); P = np.empty(n * 3, 'f'); me.vertices.foreach_get('co', P); c = np.ones((n, 4), 'f'); c[:, :3] = mau(P.reshape(-1, 3)); a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.ravel())
def vatThe(ten, me, vl=None):
    o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o)
    if vl: me.materials.append(vl)
    return o
def dang(o, ten, f):
    """Thêm một dáng biến hình: f nhận điểm gốc, trả điểm mới."""
    me = o.data
    if not me.shape_keys: o.shape_key_add(name='goc')
    n = len(me.vertices); P = np.empty(n * 3, 'f'); me.vertices.foreach_get('co', P); k = o.shape_key_add(name=ten); k.data.foreach_set('co', f(P.reshape(-1, 3).copy()).astype('f').ravel()); k.value = 0; return k
def khoa(k, thuoc, ds, noi='BEZIER'):
    for f, v in ds: setattr(k, thuoc, v); k.keyframe_insert(thuoc, frame=f)
def tuyen(h):
    h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (0, 2, 4))
def tron(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + np.array(b) * t
def dom(P, c, r, m=1.0): return np.exp(-((P - np.array(c)) ** 2).sum(-1) / (r * r)) * m
# ---------- Chất liệu ----------
def chat(ten, mau='#ffffff', nham=0.5, thuocTinh=False, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*tuyen(mau), 1); b.inputs['Roughness'].default_value = nham
    if thuocTinh: a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'mau'; t.links.new(a.outputs[0], b.inputs['Base Color'])
    for x, v in k.items(): b.inputs[x.replace('_', ' ')].default_value = v
    return m
def san(m, *lop):
    """Độ sần: từng lớp (kiểu, cỡ, độ sâu)."""
    t = m.node_tree; b = t.nodes['Principled BSDF']; tr = None; toa = t.nodes.new('ShaderNodeTexCoord')
    for kieu, co, sau in lop:
        n = t.nodes.new({'on': 'ShaderNodeTexNoise', 'te': 'ShaderNodeTexVoronoi'}[kieu]); n.inputs['Scale'].default_value = co; t.links.new(toa.outputs['Object'], n.inputs['Vector'])
        if kieu == 'on': n.inputs['Detail'].default_value = 5
        u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 1; u.inputs['Distance'].default_value = sau; t.links.new(n.outputs[0], u.inputs['Height'])
        if tr: t.links.new(tr.outputs[0], u.inputs['Normal'])
        tr = u
    t.links.new(tr.outputs[0], b.inputs['Normal']); return m
def denDien(ten, p, dich, suc, co, mau='#ffffff'):
    l = bpy.data.lights.new(ten, 'AREA'); l.energy = suc; l.size = co; l.color = tuyen(mau); o = bpy.data.objects.new(ten, l); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(dich) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def mayQuay(p, dich, goc=32, net=None, khau=1.8):
    c = bpy.data.cameras.new('may'); o = bpy.data.objects.new('may', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; c.sensor_fit = 'VERTICAL'; c.angle = math.radians(goc); o.location = p; o.rotation_euler = (Vector(dich) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.dof.use_dof = True; c.dof.focus_distance = net or (Vector(dich) - Vector(p)).length; c.dof.aperture_fstop = khau; return o
def hop(ten, c, s, vl, bo=0.02):
    x, y, z = [v / 2 for v in s]; me = bpy.data.meshes.new(ten); me.from_pydata([(a * x, b * y, d * z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); o = vatThe(ten, me, vl); o.location = c; b = o.modifiers.new('bo', 'BEVEL'); b.width = bo; b.segments = 3; return o
def soiToc(ten, duong, rong, vl):
    """Sợi tóc thật. duong: (số sợi, số điểm, 3); rong: bán kính từng điểm."""
    n, m, _ = duong.shape; cv = bpy.data.hair_curves.new(ten); cv.add_curves([m] * n); cv.attributes['position'].data.foreach_set('vector', duong.astype('f').ravel()); r = cv.attributes.get('radius') or cv.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.broadcast_to(rong, (n, m)).astype('f').ravel()); return vatThe(ten, cv, vl)
def xuat(tep, W=1080, H=1920, mau=48, phim=0.0, sang=0.0, tuongPhan='AgX - Medium High Contrast'):
    s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.render.resolution_x, s.render.resolution_y = W, H; e = s.eevee; e.taa_render_samples = mau; e.use_raytracing = True
    if hasattr(e, 'use_shadow_jitter_viewport'): e.use_shadow_jitter_viewport = True
    s.render.use_motion_blur = phim > 0; s.render.motion_blur_shutter = max(phim, 0.01); s.view_settings.view_transform = 'AgX'; s.view_settings.look = tuongPhan; s.view_settings.exposure = sang; s.render.fps = 30; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95; s.render.filepath = tep; s.render.hair_type = 'STRIP' if 'STRIP' in s.render.bl_rna.properties['hair_type'].enum_items else s.render.hair_type
def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; return w.node_tree.nodes['Background']
