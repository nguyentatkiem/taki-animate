"""Bên trong lồng ngực: phổi chia thùy, khí quản có vòng sụn, cây phế quản phân nhánh, tim, xương sườn."""
from cong_cu import *
def cayPheQuan(hat=5):
    """Trả danh sách đoạn (a, b, bán kính đầu, bán kính cuối), rẽ đôi dần như thật."""
    R = np.random.default_rng(hat); ds = [((0, 0.05, 2.6), (0, 0.05, 0.95), 0.17, 0.16)]
    def re(p, h, l, r, lop, ben):
        h = h / np.linalg.norm(h); q = p + h * l; ds.append((tuple(p), tuple(q), r, r * 0.84))
        if lop == 0: return
        t = np.cross(h, R.normal(size=3)); t /= np.linalg.norm(t); g = R.uniform(0.38, 0.62)
        for d, k in ((1, 0.8), (-1, 0.72)):
            n = h * math.cos(g) + t * d * math.sin(g); n[0] += 0.1 * ben; m = q + n * l * 0.8; c = np.array([1.12 * ben, 0.05, -0.15]); e = (m - c) / np.array([0.7, 0.5, 1.35]); s = float((e * e).sum()); n = n - (e / np.array([0.7, 0.5, 1.35])) * 0.35 * max(0, s - 0.45); re(q, n, l * 0.8, r * k, lop - 1, ben)
    for b in (-1, 1): re(np.array([0, 0.05, 0.97]), np.array([0.85 * b, 0.0, -0.75]), 0.62, 0.125, 6, b)
    return ds
def ongCay(ds, vl):
    v, f = [], []; k = 10
    for a, b, r0, r1 in ds:
        a, b = Vector(a), Vector(b); t = (b - a).normalized(); x = t.orthogonal().normalized(); y = t.cross(x); g = len(v)
        for p, r in ((a, r0), (b, r1)):
            for j in range(k): u = j * 2 * math.pi / k; v.append(tuple(p + x * math.cos(u) * r + y * math.sin(u) * r))
        c = len(v); v.append(tuple(b + t * r1 * 0.5)); f += [(g + j, g + (j + 1) % k, g + k + (j + 1) % k, g + k + j) for j in range(k)] + [(g + k + j, g + k + (j + 1) % k, c) for j in range(k)]
    me = bpy.data.meshes.new('cay'); me.from_pydata(v, [], f); me.shade_smooth(); return vatThe('cay', me, vl)
def sdfPhoi(ben):
    def f(P):
        x = P[:, 0] * ben; y, z = P[:, 1], P[:, 2]; Q = np.stack([x, y, z], -1); d = elip(Q, (1.12, 0.08, -0.35), (0.78, 0.66, 1.25)); d = hoa(d, elip(Q, (0.92, 0.1, 0.75), (0.52, 0.48, 0.85)), 0.5); d = giao(d, -cau(Q, (0.95, 0.15, -2.55), 1.35), 0.12); d = khoet(d, elip(Q, (0.2, 0.0, -0.1), (0.4, 0.7, 1.7)), 0.15)
        if ben > 0: d = khoet(d, elip(Q, (0.42, -0.45, -0.75), (0.5, 0.5, 0.72)), 0.15)
        # rãnh ngăn thùy
        m = z + 0.1 - 0.75 * (y + 0.1) + 0.25 * (x - 1.1); d = d + 0.075 * np.exp(-(m / 0.035) ** 2)
        if ben < 0: m2 = z - 0.38 + 0.12 * (x - 1.1); d = d + 0.07 * np.exp(-(m2 / 0.032) ** 2) * (m > 0) * np.clip(-y * 4 + 0.4, 0, 1)
        return d + 0.012 * np.sin(P[:, 0] * 7 + 1) * np.sin(P[:, 1] * 8) * np.sin(z * 6)
    return f
def chatPhoi(trong=1.0):
    m = chat('phoi', '#E58C88', 0.36, Subsurface_Weight=0.4, Subsurface_Radius=(0.3, 0.07, 0.05), Subsurface_Scale=0.5, Coat_Weight=0.55, Coat_Roughness=0.16); t = m.node_tree; b = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new; to = N('ShaderNodeTexCoord'); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 5; L(to.outputs['Object'], n.inputs['Vector']); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0.32; e[0].color = (*tuyen('#C2595C'), 1); e[1].position = 0.7; e[1].color = (*tuyen('#F2AAA0'), 1); L(n.outputs[0], r.inputs[0])
    # tiểu thùy: ô đa giác viền sẫm
    v = N('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 13; L(to.outputs['Object'], v.inputs['Vector']); s = N('ShaderNodeMapRange'); s.inputs[1].default_value = 0; s.inputs[2].default_value = 0.07; s.inputs[3].default_value = 0.32; s.inputs[4].default_value = 0; L(v.outputs[0], s.inputs[0]); x = N('ShaderNodeMix'); x.data_type = 'RGBA'; L(s.outputs[0], x.inputs[0]); L(r.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*tuyen('#A03E48'), 1); L(x.outputs[2], b.inputs['Base Color'])
    u = N('ShaderNodeBump'); u.inputs['Distance'].default_value = 0.012; h = N('ShaderNodeMapRange'); h.inputs[2].default_value = 0.16; L(v.outputs[0], h.inputs[0]); L(h.outputs[0], u.inputs['Height']); L(u.outputs[0], b.inputs['Normal'])
    if trong < 1: lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = 0.35; a = N('ShaderNodeMapRange'); a.inputs[3].default_value = trong; a.inputs[4].default_value = 0.95; L(lw.outputs['Facing'], a.inputs[0]); L(a.outputs[0], b.inputs['Alpha']); m.surface_render_method = 'BLENDED'; m.use_backface_culling = True
    return m
def longNguc():
    vP = chatPhoi(); vT = chatPhoi(0.42); vK = san(chat('khi', '#EBC6B0', 0.33, Subsurface_Weight=0.3, Subsurface_Scale=0.2, Coat_Weight=0.5), ('on', 14, 0.006)); vC = chat('cayc', '#FFE3C4', 0.35, Coat_Weight=0.4, Emission_Color=(*tuyen('#FFB070'), 1), Emission_Strength=0.5); vX = san(chat('xuong', '#EADBC0', 0.5, Subsurface_Weight=0.25, Subsurface_Scale=0.15), ('on', 9, 0.012)); vI = san(chat('tim', '#A3242B', 0.3, Subsurface_Weight=0.3, Subsurface_Radius=(0.3, 0.04, 0.03), Subsurface_Scale=0.3, Coat_Weight=0.7, Coat_Roughness=0.12), ('on', 6, 0.02)); vN = san(chat('nen', '#7A1D22', 0.7, Subsurface_Weight=0.2, Coat_Weight=0.5), ('on', 2.2, 0.12), ('te', 5, 0.05))
    kq = {'phoi': []}
    for b, vl in ((-1, vP), (1, vT)):
        lo = (0.1, -0.85, -2.0) if b > 0 else (-2.1, -0.85, -2.0); hi = (2.1, 0.95, 1.8) if b > 0 else (-0.1, 0.95, 1.8); o = luoi('phoi', sdfPhoi(b), lo, hi, 0.018, vl); tam = np.array([0.45 * b, 0.1, 0.9]); k = dang(o, 'phong', lambda P: tam + (P - tam) * np.array([1.2, 1.24, 1.13]) + 0.0); kq['phoi'].append(k)
    ds = cayPheQuan(); c = ongCay(ds[1:], vC); c.scale = (1, 1, 1); kq['cay'] = c
    def ongK(P): a = np.abs(P[:, 0]); r = 0.185 + 0.028 * np.sin(P[:, 2] * 38); d = np.hypot(P[:, 0], P[:, 1] - 0.05) - r; d = np.maximum(d, 0.95 - P[:, 2]); e = que(np.stack([a, P[:, 1], P[:, 2]], -1), (0, 0.05, 1.0), (0.56, 0.05, 0.5), 0.17, 0.125) - 0.012 * np.sin((a + 1.1 * (1 - P[:, 2])) * 34); return hoa(d, e, 0.09)
    k = luoi('khi', ongK, (-0.9, -0.35, 0.2), (0.9, 0.45, 3.2), 0.014, vK); kq['khi'] = dang(k, 'phong', lambda P: np.stack([P[:, 0] * (1 + 0.22 * (P[:, 2] > 0.2)), (P[:, 1] - 0.05) * 1.22 + 0.05, P[:, 2]], -1))
    def tim(P): d = elip(P, (0.12, -0.3, -0.62), (0.52, 0.42, 0.55)); d = hoa(d, elip(P, (0.36, -0.42, -1.0), (0.34, 0.32, 0.45)), 0.3); d = hoa(d, elip(P, (-0.2, -0.22, -0.25), (0.3, 0.3, 0.32)), 0.15); d = hoa(d, que(P, (0.05, -0.18, -0.2), (0.12, -0.1, 0.42), 0.17, 0.15), 0.1); s = np.exp(-((P[:, 0] - 0.12 - 0.35 * (P[:, 2] + 0.6)) / 0.04) ** 2) * (P[:, 2] < -0.3); return d - 0.018 * s
    t = luoi('tim', tim, (-0.8, -1.0, -1.7), (1.0, 0.4, 0.8), 0.016, vI, None); t.scale = (0.86, 0.86, 0.86); t.location = (0.02, 0.02, -0.08); kq['tim'] = dang(t, 'dap', lambda P: np.array([0.12, -0.25, -0.5]) + (P - np.array([0.12, -0.25, -0.5])) * 0.92)
    # xương sườn phía sau và hai bên
    v = []
    for i in range(9):
        z = 1.55 - i * 0.44; rx = 1.65 + 0.55 * math.sin(min(1, (i + 1) / 6) * 1.57)
        for b in (-1, 1): v.append([Vector((b * rx * math.sin(u), 1.35 * math.cos(u) + 0.05, z - 0.55 * (u / 2.2))) for u in np.linspace(0.05, 1.95, 34)])
    me = ongNhonDay(v, 0.105, 12); vatThe('suon', me, vX); cs = luoi('song', lambda P: hoa(np.hypot(P[:, 0], P[:, 1] - 1.35) - 0.24 - 0.05 * np.cos(P[:, 2] * 14.3), 9.0 * np.ones(len(P)), 0.1), (-0.4, 0.9, -3), (0.4, 1.8, 3), 0.03, vX)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1); n = bpy.context.object; n.scale = (2.75, 2.3, 4.2); n.location = (0, -0.1, 0); n.data.materials.append(vN); n.data.shade_smooth(); n.visible_shadow = False; kq['vo'] = n
    vH = san(chat('hoanh', '#9C3A35', 0.4, Subsurface_Weight=0.25, Subsurface_Scale=0.2, Coat_Weight=0.4), ('on', 5, 0.04)); h = luoi('hoanh', lambda P: elip(P, (0, 0.1, -2.75), (2.35, 1.5, 1.25)), (-2.4, -1.5, -3.6), (2.4, 1.7, -1.4), 0.04, vH); kq['hoanh'] = h
    return kq
def ongNhonDay(ds, r, k):
    v, f = [], []
    for d in ds:
        n = len(d); g = len(v)
        for i, p in enumerate(d):
            t = (d[min(i + 1, n - 1)] - d[max(i - 1, 0)]).normalized(); b = Vector((0, 0, 1)); b = (b - t * b.dot(t)).normalized(); a = t.cross(b)
            for j in range(k): u = j * 2 * math.pi / k; v.append(tuple(p + a * math.cos(u) * r * 0.6 + b * math.sin(u) * r * 1.25))
        f += [(g + i * k + j, g + i * k + (j + 1) % k, g + (i + 1) * k + (j + 1) % k, g + (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(g + (n - 1) * k + j for j in range(k))]
    me = bpy.data.meshes.new('suon'); me.from_pydata(v, [], f); me.shade_smooth(); return me
def hatHoi(vl, so, hat=1, r=(0.018, 0.042)):
    """Hạt hơi sáng, vị trí đặt theo từng khung."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1); m = bpy.context.object; m.data.materials.append(vl); m.data.shade_smooth(); m.location = (0, 90, 0); R = np.random.default_rng(hat); ds = []
    for i in range(so): o = bpy.data.objects.new('hat', m.data); bpy.context.scene.collection.objects.link(o); q = R.uniform(*r); o.scale = (q, q, q); ds.append((o, R.random(), R.normal(0, 1, 3), q))
    return ds
def chatHoi(): return chat('hoi', '#DDF4FF', 0.2, Emission_Color=(*tuyen('#A9E2FF'), 1), Emission_Strength=3.2)
def muiTen(vl):
    """Mũi tên khối, chỉ xuống dưới."""
    v = [(-.09, 0, .5), (.09, 0, .5), (.09, 0, 0), (.24, 0, 0), (0, 0, -.32), (-.24, 0, 0), (-.09, 0, 0)]; me = bpy.data.meshes.new('mt'); n = len(v); me.from_pydata([(x, -.05, z) for x, _, z in v] + [(x, .05, z) for x, _, z in v], [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]); me.validate(); o = vatThe('muiten', me, vl); b = o.modifiers.new('b', 'BEVEL'); b.width = .025; b.segments = 3; return o
DUONG_TAI = [np.array(p) for p in ((-2.3, 0, -2.9), (-1.35, 0, -1.55), (-0.62, 0, -0.55), (-0.2, 0, 0.12), (0.02, 0, 0.62))]
def tren(ds, t):
    t = max(0, min(0.9999, t)) * (len(ds) - 1); i = int(t); return ds[i] * (1 - t + i) + ds[i + 1] * (t - i)
def taiTrong():
    """Mặt cắt tai: ống tai, màng nhĩ, khoang tai giữa, ba xương nhỏ, ốc tai, vòi nhĩ nối xuống họng."""
    def hoc(P):
        d = que(P, (0.62, 0, 0.62), (3.4, 0, 0.95), 0.4, 0.5) + 0.02 * np.sin(P[:, 0] * 6); k = elip(P, (0.0, 0, 0.6), (0.52, 0.5, 0.72)); v = None
        for a, b, r0, r1 in zip(DUONG_TAI[:-1], DUONG_TAI[1:], (0.34, 0.19, 0.15, 0.17), (0.19, 0.15, 0.17, 0.22)): e = que(P, a, b, r0, r1); v = e if v is None else hoa(v, e, 0.1)
        return np.minimum(d, hoa(k, v, 0.14))
    def khoi(P): h = hoc(P); m = np.maximum(-P[:, 1] + 0.012 * np.sin(P[:, 0] * 3) * np.sin(P[:, 2] * 4), P[:, 1] - 1.1); return khoet(m, h, 0.035)
    X, H, B = np.array(tuyen('#E9CBA8')), np.array(tuyen('#D2606A')), np.array(tuyen('#F0A79A'))
    def mau(P): h = hoc(P); c = np.tile(X, (len(P), 1)); lop = np.sin(P[:, 0] * 11 + np.sin(P[:, 2] * 7) * 2) * np.sin(P[:, 2] * 13) > 0.72; c = tron(c, X * 0.72, lop * 0.7 * (h > 0.3)); c = tron(c, B, np.clip((0.26 - h) * 9, 0, 1)); return tron(c, H, np.clip((0.09 - h) * 14, 0, 1))
    vK = san(chat('khoi', nham=0.45, thuocTinh=True, Subsurface_Weight=0.25, Subsurface_Radius=(0.25, 0.07, 0.05), Subsurface_Scale=0.2, Coat_Weight=0.35, Coat_Roughness=0.2), ('on', 11, 0.02), ('te', 24, 0.008)); kq = {'khoi': luoi('khoi', khoi, (-2.7, -0.1, -3.6), (2.9, 1.05, 3.9), 0.024, vK, mau)}
    vN = chat('nhi', '#F6C7B4', 0.25, Subsurface_Weight=0.5, Subsurface_Radius=(0.4, 0.12, 0.08), Subsurface_Scale=0.3, Coat_Weight=0.7, Coat_Roughness=0.1, Alpha=0.93); nhi = luoi('nhi', lambda P: np.hypot(np.maximum(np.hypot(P[:, 1], P[:, 2]) - 0.44, 0), P[:, 0] + 0.1 * np.exp(-(P[:, 1] ** 2 + P[:, 2] ** 2) / 0.05)) - 0.024, (-0.3, -0.55, -0.55), (0.2, 0.55, 0.55), 0.011, vN, lambda P: tron(np.tile(np.array(tuyen('#F6C7B4')), (len(P), 1)), H, np.clip(np.abs(np.sin(np.arctan2(P[:, 2], P[:, 1]) * 5 + np.hypot(P[:, 1], P[:, 2]) * 3)) ** 18, 0, 1) * 0.8)); nhi.location = (0.56, 0, 0.62); nhi.rotation_euler = (0, math.radians(-14), 0); kq['nhi'] = nhi; vN.node_tree.links.new(vN.node_tree.nodes.new('ShaderNodeVertexColor').outputs[0], vN.node_tree.nodes['Principled BSDF'].inputs['Base Color']); [setattr(x, 'layer_name', 'mau') for x in vN.node_tree.nodes if x.type == 'VERTEX_COLOR']
    kq['phong'] = dang(nhi, 'phong', lambda P: P + np.array([1.0, 0, 0]) * (0.34 * np.clip(1 - (P[:, 1] ** 2 + P[:, 2] ** 2) / 0.21, 0, 1))[:, None])
    def rach(P): r = np.hypot(P[:, 1] + 0.05, P[:, 2]); a = np.arctan2(P[:, 2], P[:, 1] + 0.05); w = np.exp(-((np.abs(P[:, 2] + 0.05 * np.sin(P[:, 1] * 22))) / 0.05) ** 2) * (np.abs(P[:, 1] + 0.05) < 0.26); return P + np.stack([0.24 * w, 0 * w, np.sign(P[:, 2] + 0.05 * np.sin(P[:, 1] * 22)) * 0.13 * w], 1)
    kq['rach'] = dang(nhi, 'rach', rach); vX = san(chat('xuongnho', '#F7EAD2', 0.35, Subsurface_Weight=0.3, Subsurface_Scale=0.08, Coat_Weight=0.4), ('on', 20, 0.006))
    def xuongNho(P): d = hoa(cau(P, (0.16, -0.12, 1.0), 0.115), que(P, (0.2, -0.12, 0.92), (0.44, -0.12, 0.56), 0.055, 0.035), 0.06); d2 = hoa(elip(P, (-0.04, -0.12, 1.0), (0.12, 0.09, 0.1)), que(P, (-0.06, -0.12, 0.95), (-0.12, -0.12, 0.62), 0.05, 0.03), 0.06); t = np.hypot(np.hypot((P[:, 0] + 0.27) * 1.0, P[:, 2] - 0.6) - 0.1, P[:, 1] + 0.12) - 0.022; return np.minimum(np.minimum(d, d2), hoa(t, elip(P, (-0.4, -0.12, 0.6), (0.03, 0.09, 0.12)), 0.03))
    kq['xuong'] = luoi('xn', xuongNho, (-0.55, -0.35, 0.4), (0.6, 0.1, 1.25), 0.011, vX); vO = san(chat('oc', '#C78BB5', 0.3, Subsurface_Weight=0.3, Subsurface_Scale=0.12, Coat_Weight=0.6), ('on', 9, 0.01)); g = [Vector((-1.16 + 0.62 * (1 - i / 90) * math.cos(-0.5 + i * 0.19), -0.1 - 0.42 * (i / 90), 0.42 + 0.62 * (1 - i / 90) * math.sin(-0.5 + i * 0.19))) for i in range(88)]; vatThe('oc', ongNhonR(g, 0.2, 0.06), vO)
    for a, b in ((0, 0.0), (1.0, 0.5), (-0.9, 0.4)): vatThe('bk', ongNhonR([Vector((-0.95 + 0.42 * math.cos(u) * math.cos(a), -0.12 - 0.3 * abs(math.sin(u)) * b - 0.42 * math.cos(u) * math.sin(a) * 0.4, 1.35 + 0.55 * math.sin(u))) for u in np.linspace(-0.4, 3.5, 40)], 0.075, 0.075), vO)
    return kq
def ongNhonR(d, r0, r1, k=20):
    v, f = [], []; n = len(d)
    for i, p in enumerate(d):
        t = (d[min(i + 1, n - 1)] - d[max(i - 1, 0)]).normalized(); a = Vector((0, 1, 0)); a = (a - t * a.dot(t)).normalized(); b = t.cross(a); r = r0 + (r1 - r0) * i / (n - 1)
        for j in range(k): u = j * 2 * math.pi / k; v.append(tuple(p + a * math.cos(u) * r + b * math.sin(u) * r))
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(range(k)), tuple((n - 1) * k + j for j in range(k))]; me = bpy.data.meshes.new('ong'); me.from_pydata(v, [], f); me.shade_smooth(); return me
def longHong():
    """Lòng họng nhìn dọc: thành ống ướt có nếp, một vết rách toác ra."""
    nU, nV = 260, 420; u, v = np.meshgrid(np.linspace(0, 2 * np.pi, nU, endpoint=False), np.linspace(-1, 11, nV), indexing='ij'); r = 1.25 + 0.13 * np.sin(u * 3 + 0.4 * np.sin(v)) + 0.07 * np.sin(v * 5.2 + 0.5 * np.sin(u * 2)) + 0.04 * np.sin(u * 7 + v * 0.7) - 0.045 * np.clip(v - 3, 0, 8); L = lambda r: np.stack([r * np.cos(u) + 0.25 * np.sin(v * 0.42), v, r * np.sin(u) * 1.12 + 0.3 * np.sin(v * 0.5)], -1).reshape(-1, 3).astype('f'); P = L(r); I = np.arange(nU * nV).reshape(nU, nV); a, b, c, d = I[:, :-1], np.roll(I, -1, 0)[:, :-1], np.roll(I, -1, 0)[:, 1:], I[:, 1:]; me = bpy.data.meshes.new('hong'); me.from_pydata(P.tolist(), [], np.stack([a, d, c, b], -1).reshape(-1, 4).tolist()); me.shade_smooth()
    du = np.angle(np.exp(1j * (u - 0.35 - 0.12 * np.sin(v * 5)))); w = np.exp(-(du / 0.13) ** 2) * np.clip(1 - np.abs(v - 2.9) / 1.15, 0, 1) ** 0.6; W = w.reshape(-1)
    # viền vết rách đỏ gắt, lòng vết sẫm; độ đậm theo mức rách qua một số chung của chất liệu
    a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.stack([W, W, W, np.ones_like(W)], 1).astype('f').ravel()); m = san(chat('hong', '#D9645F', 0.3, Subsurface_Weight=0.35, Subsurface_Radius=(0.35, 0.08, 0.05), Subsurface_Scale=0.3, Coat_Weight=0.85, Coat_Roughness=0.12), ('on', 3.2, 0.05), ('te', 9, 0.02)); t = m.node_tree; n = t.nodes.new; k = t.links.new; vc = n('ShaderNodeVertexColor'); vc.layer_name = 'mau'; muc = n('ShaderNodeValue'); nh = n('ShaderNodeMath'); nh.operation = 'MULTIPLY'; k(vc.outputs[0], nh.inputs[0]); k(muc.outputs[0], nh.inputs[1]); rp = n('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (*tuyen('#DB6A64'), 1); e[1].position = 0.8; e[1].color = (*tuyen('#2A0306'), 1)
    for p, h in ((0.2, '#D9504C'), (0.4, '#FF2A22'), (0.55, '#8E0F12')): q = e.new(p); q.color = (*tuyen(h), 1)
    k(nh.outputs[0], rp.inputs[0]); k(rp.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color']); o = vatThe('hong', me, m); s = L(r + 0.55 * w - 0.12 * np.exp(-((np.abs(du) - 0.24) / 0.09) ** 2) * (np.abs(v - 2.9) < 1.1)); kr = dang(o, 'rach', lambda _: s); kp = dang(o, 'phong', lambda _: L(r * (1 + 0.13 * np.exp(-((v - 3.2) / 2.2) ** 2)))); return {'rach': kr, 'phong': kp, 'muc': muc.outputs[0], 'o': o}
